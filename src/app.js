// Builds the app but does not start it, so tests can import it (Lecture 6).
import path from "node:path";
import express from "express";
import { pool } from "./db.js";
import { mountDocs } from "./docs.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { requestLogger } from "./middleware/logger.js";
import { v1 } from "./routes/index.js";

export const app = express();

// 1. Middleware for every request. Order matters: top to bottom.
app.use(requestLogger);
app.use(express.json({ limit: "100kb" })); // JSON body -> req.body
app.use(express.static(path.join(import.meta.dirname, "..", "public")));

// 2. Routes
app.get("/health", async (req, res) => {
  await pool.query("SELECT 1"); // throws if the database is down
  res.json({ status: "ok" });
});
mountDocs(app); // /docs
app.use("/api/v1", v1);

// 3. Errors: always last
app.use(notFound);
app.use(errorHandler);
