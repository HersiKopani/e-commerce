import { Router } from "express";
import { productsRouter } from "./products.routes.js";

// Version 1 of the API: everything here is under /api/v1
export const v1 = Router();

v1.use("/products", productsRouter);

// TODO (students): add your routers here
// v1.use("/categories", categoriesRouter);
// v1.use("/customers", customersRouter);
// v1.use("/orders", ordersRouter);
