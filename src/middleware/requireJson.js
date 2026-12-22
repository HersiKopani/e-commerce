import { AppError } from "../errors.js";

// Route-level middleware: POST and PATCH must send Content-Type: application/json
export function requireJson(req, res, next) {
  if (!req.is("application/json")) {
    throw new AppError("Send JSON with Content-Type: application/json", 415);
  }
  next();
}
