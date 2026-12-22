import { z } from "zod";
import { atLeastOneField, id, listQuery } from "./common.js";

const fields = {
  categoryId: z.int("Must be a whole number").min(1),
  sku: z.string().trim().regex(/^[A-Z]{3}-\d{3}$/, "Must look like LAP-001"),
  name: z.string().trim().min(2, "At least 2 characters").max(100),
  description: z.string().trim().max(1000),
  price: z.number().min(0.01, "At least 0.01").max(999_999.99).multipleOf(0.01, "At most 2 decimals"),
  stock: z.int("Must be a whole number").min(0, "Cannot be negative").max(1_000_000),
};

// strictObject rejects unknown fields, e.g. { "id": 5 }
export const createProduct = z.strictObject({
  ...fields,
  description: fields.description.default(""),
  stock: fields.stock.default(0),
});

// Made from "fields", not from createProduct: a PATCH must not fill in defaults
export const updateProduct = z.strictObject(fields).partial().refine(...atLeastOneField);

export const productListQuery = z.strictObject({
  ...listQuery(["id", "name", "price", "stock"]),
  categoryId: id.optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
});
