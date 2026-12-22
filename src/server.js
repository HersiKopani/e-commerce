// Starts and stops the server. Everything else is in app.js.
import { app } from "./app.js";
import { config } from "./config.js";
import { pool } from "./db.js";

const server = app.listen(config.port, (err) => {
  if (err) throw err; // e.g. EADDRINUSE: the port is already taken
  console.log(`API on  http://localhost:${config.port}/api/v1`);
  console.log(`Docs on http://localhost:${config.port}/docs`);
});

// Graceful shutdown (Ctrl+C): finish open requests, then close the pool
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  });
}
