// The connection to PostgreSQL (Lecture 8): ONE pool for the whole app.
import pg from "pg";
import { config } from "./config.js";

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: 10, // at most 10 open connections
});

// An idle connection can drop (e.g. the database restarts). Without this
// listener the "error" event would crash the process.
pool.on("error", (err) => console.error("Idle database connection failed:", err.message));

// Run several queries as all-or-nothing:
//   await withTransaction(async (client) => {
//     await client.query("INSERT ...");
//     await client.query("UPDATE ...");
//   });
export async function withTransaction(fn) {
  const client = await pool.connect(); // the SAME connection for every query
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK"); // undo everything
    throw err;
  } finally {
    client.release(); // back to the pool
  }
}
