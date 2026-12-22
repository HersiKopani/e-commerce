// npm run db:reset -> runs db/schema.sql, then db/seed.sql.
// Deletes all data in the tables! If one statement fails, nothing changes.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pool, withTransaction } from "../src/db.js";

const dbDir = path.join(import.meta.dirname, "..", "db");

export async function resetDb() {
  const [schema, seed] = await Promise.all([
    readFile(path.join(dbDir, "schema.sql"), "utf8"),
    readFile(path.join(dbDir, "seed.sql"), "utf8"),
  ]);
  await withTransaction(async (client) => {
    await client.query(schema);
    await client.query(seed);
  });
}

// Only when run directly, not when the tests import it
if (process.argv[1] === import.meta.filename) {
  await resetDb();
  await pool.end();
  console.log("Database reset: tables created and seed data inserted");
}
