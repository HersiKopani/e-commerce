// Mounted at /api/v1/products. Handlers stay thin: validate -> repository -> response.
// No try/catch: in Express 5 a thrown error goes to errorHandler by itself.
import { Router } from "express";
import { NotFoundError } from "../errors.js";
import { requireJson } from "../middleware/requireJson.js";
import { validate } from "../middleware/validate.js";
import * as products from "../repositories/products.repo.js";
import { idParams } from "../schemas/common.js";
import { createProduct, productListQuery, updateProduct } from "../schemas/product.schema.js";

export const productsRouter = Router();

// GET /products?q=phone&categoryId=2&minPrice=100&maxPrice=700&sort=-price&page=1&limit=10
productsRouter.get("/", validate({ query: productListQuery }), async (req, res) => {
  res.json(await products.list(req.valid.query));
});

// GET /products/stats
// Must be BEFORE "/:id", otherwise "stats" is read as an id
productsRouter.get("/stats", async (req, res) => {
  res.json(await products.stats());
});

// GET /products/1
productsRouter.get("/:id", validate({ params: idParams }), async (req, res) => {
  const { id } = req.valid.params;
  const product = await products.findById(id);
  if (!product) throw new NotFoundError(`Product ${id} not found`);
  res.json(product);
});

// POST /products -> 201 + Location. Duplicate sku: 409. Unknown category: 400.
productsRouter.post("/", requireJson, validate({ body: createProduct }), async (req, res) => {
  const product = await products.create(req.valid.body);
  res.status(201).location(`${req.baseUrl}/${product.id}`).json(product);
});

// PATCH /products/1 -> changes only the fields that are sent
productsRouter.patch(
  "/:id",
  requireJson,
  validate({ params: idParams, body: updateProduct }),
  async (req, res) => {
    const { id } = req.valid.params;
    const product = await products.update(id, req.valid.body);
    if (!product) throw new NotFoundError(`Product ${id} not found`);
    res.json(product);
  },
);

// DELETE /products/1 -> 204 without a body. Product in an order: 409.
productsRouter.delete("/:id", validate({ params: idParams }), async (req, res) => {
  const { id } = req.valid.params;
  const removed = await products.remove(id);
  if (!removed) throw new NotFoundError(`Product ${id} not found`);
  res.status(204).end();
});
