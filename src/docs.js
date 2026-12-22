// Swagger UI (Lecture 7): shows openapi.yaml at /docs, and as JSON at /docs.json
import { readFileSync } from "node:fs";
import path from "node:path";
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";

const file = path.join(import.meta.dirname, "..", "openapi.yaml");

export function mountDocs(app) {
  const spec = parse(readFileSync(file, "utf8")); // Sync is fine: runs once, at startup
  app.get("/docs.json", (req, res) => res.json(spec));
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));
}
