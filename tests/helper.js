// Starts the app on a free port with its OWN database (<name>_test),
// so the tests never touch your development data.
import pg from "pg";

export async function startTestApp() {
  const url = new URL(process.env.DATABASE_URL);
  const testDb = `${url.pathname.slice(1)}_test`;

  const admin = new pg.Client({ connectionString: url.href });
  await admin.connect();
  const { rows } = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [testDb]);
  if (rows.length === 0) await admin.query(`CREATE DATABASE ${admin.escapeIdentifier(testDb)}`);
  await admin.end();

  url.pathname = `/${testDb}`;
  process.env.DATABASE_URL = url.href;

  // Import AFTER changing DATABASE_URL: db.js reads it once
  const { app } = await import("../src/app.js");
  const { pool } = await import("../src/db.js");
  const { resetDb } = await import("../scripts/reset-db.js");
  await resetDb();

  const server = app.listen(0); // 0 = any free port
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://localhost:${server.address().port}`;

  return {
    // api("GET", "/path") or api("POST", "/path", { ... })
    async api(method, path, body, headers = { "Content-Type": "application/json" }) {
      const res = await fetch(base + path, {
        method,
        headers: body === undefined ? {} : headers,
        body: typeof body === "object" ? JSON.stringify(body) : body,
      });
      const text = await res.text();
      const isJson = res.headers.get("content-type")?.includes("json");
      return { status: res.status, headers: res.headers, body: isJson ? JSON.parse(text) : text };
    },
    async stop() {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
      await pool.end();
    },
  };
}
