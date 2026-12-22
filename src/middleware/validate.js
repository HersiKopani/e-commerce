import { ValidationError } from "../errors.js";

// A middleware factory (Lecture 7): schemas in, middleware out.
//   validate({ params: idParams, body: createSchema })
// Clean values go to req.valid.params / .query / .body
// (in Express 5 req.query is read-only, so we do not overwrite it).
export const validate = (schemas) => (req, res, next) => {
  const errors = [];
  req.valid = {};

  for (const [part, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[part] ?? {});
    if (result.success) {
      req.valid[part] = result.data;
    } else {
      for (const issue of result.error.issues) {
        errors.push({ in: part, field: issue.path.join(".") || part, message: issue.message });
      }
    }
  }

  if (errors.length > 0) throw new ValidationError(errors); // every error at once
  next();
};
