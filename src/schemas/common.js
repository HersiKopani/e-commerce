import { z } from "zod";

// An id from the URL is a string: coerce it to a number.
// The maximum is the largest PostgreSQL INTEGER.
export const id = z.coerce.number("Must be a number").int().min(1).max(2_147_483_647);

export const idParams = z.strictObject({ id });

// ?page=&limit=&sort= work the same on every collection
export const listQuery = (sortFields) => ({
  q: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sort: z.enum(sortFields.flatMap((field) => [field, `-${field}`])).default(sortFields[0]),
});

// PATCH: every field is optional, but the body cannot be empty
export const atLeastOneField = [
  (body) => Object.keys(body).length > 0,
  { message: "Send at least one field to update" },
];
