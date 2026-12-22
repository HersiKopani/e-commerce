import { STATUS_CODES } from "node:http";
import { NotFoundError } from "../errors.js";

// Runs only when no route matched
export function notFound(req, res, next) {
  next(new NotFoundError(`Cannot ${req.method} ${req.originalUrl}`));
}

// Errors that come from a library, not from our code: code -> [status, message]
const KNOWN_ERRORS = {
  // express.json()
  "entity.parse.failed": [400, "Invalid JSON body"],
  "entity.too.large": [413, "Request body is too large"],
  // PostgreSQL (Lecture 8)
  23505: [409, "This value already exists"], // unique_violation
  23503: [400, "A referenced row does not exist"], // foreign_key_violation
  23001: [409, "Other rows still use this row"], // restrict_violation
  23502: [400, "A required value is missing"], // not_null_violation
  23514: [400, "A value breaks a database rule"], // check_violation
  "22P02": [400, "A value has the wrong type"], // invalid input syntax
  22021: [400, "Text contains an invalid character"],
  // The database is not running
  ECONNREFUSED: [503, "The database is not available"],
};

// Error-handling middleware: Express recognises it by its FOUR parameters.
// Every error leaves the API in one shape: RFC 9457 problem details (Lecture 7).
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const known = KNOWN_ERRORS[err.type] ?? KNOWN_ERRORS[err.code];
  const status = known?.[0] ?? err.status ?? 500;
  let detail = known?.[1] ?? err.message;

  if (status >= 500) {
    console.error(err); // the details stay on the server
    if (!known) detail = "Internal server error";
  }

  const body = {
    type: "about:blank",
    title: STATUS_CODES[status],
    status,
    detail,
    instance: req.originalUrl,
  };
  if (err.errors && status === 400) body.errors = err.errors;

  res.status(status).type("application/problem+json").json(body);
}
