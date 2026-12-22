// npm test (Node's built-in test runner)
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { startTestApp } from "./helper.js";

const URL = "/api/v1/products";
const NEW = { categoryId: 3, sku: "ACC-900", name: "Webcam", price: 49.99 };
let app;

before(async () => {
  app = await startTestApp();
});
after(() => app?.stop());

test("health, docs and static page work", async () => {
  assert.equal((await app.api("GET", "/health")).status, 200);
  assert.equal((await app.api("GET", "/docs/")).status, 200);
  assert.equal((await app.api("GET", "/docs.json")).body.openapi, "3.1.0");
  assert.match((await app.api("GET", "/")).body, /E-commerce API/);
});

test("list: filter, sort and paginate", async () => {
  const { status, body } = await app.api("GET", `${URL}?categoryId=3&sort=-price&limit=2`);
  assert.equal(status, 200);
  assert.deepEqual(body.data.map((p) => p.sku), ["ACC-003", "ACC-001"]);
  assert.deepEqual(body.meta, { page: 1, limit: 2, total: 3, pages: 2 });

  const search = await app.api("GET", `${URL}?q=PHONE&minPrice=400`);
  assert.deepEqual(search.body.data.map((p) => p.name), ["Phone X"]);
});

test("list: wrong query values -> 400", async () => {
  for (const query of ["sort=password", "limit=101", "page=0", "color=red"]) {
    assert.equal((await app.api("GET", `${URL}?${query}`)).status, 400, query);
  }
});

test("stats are not read as an id", async () => {
  const { status, body } = await app.api("GET", `${URL}/stats`);
  assert.equal(status, 200);
  assert.deepEqual(body.find((row) => row.category === "Laptops"), {
    category: "Laptops",
    products: 2,
    totalStock: 17,
    averagePrice: 1199.45,
  });
});

test("get one: 200, 404 and 400", async () => {
  const found = await app.api("GET", `${URL}/1`);
  assert.equal(found.body.price, 899);
  assert.equal(found.body.categoryName, "Laptops");

  const missing = await app.api("GET", `${URL}/9999`);
  assert.equal(missing.status, 404);
  assert.match(missing.headers.get("content-type"), /application\/problem\+json/);
  assert.equal(missing.body.detail, "Product 9999 not found");

  assert.equal((await app.api("GET", `${URL}/abc`)).status, 400);
  assert.equal((await app.api("GET", `${URL}/${encodeURIComponent("1 OR 1=1")}`)).status, 400);
});

test("create, update and delete a product", async () => {
  const created = await app.api("POST", URL, NEW);
  assert.equal(created.status, 201);
  assert.equal(created.headers.get("location"), `${URL}/${created.body.id}`);
  assert.equal(created.body.stock, 0); // default

  const one = created.headers.get("location");
  const updated = await app.api("PATCH", one, { stock: 7, price: 39.9 });
  assert.equal(updated.status, 200);
  assert.deepEqual([updated.body.stock, updated.body.price, updated.body.name], [7, 39.9, "Webcam"]);

  assert.equal((await app.api("DELETE", one)).status, 204);
  assert.equal((await app.api("GET", one)).status, 404);
  assert.equal((await app.api("PATCH", one, { stock: 1 })).status, 404);
  assert.equal((await app.api("DELETE", one)).status, 404);
});

test("create: every invalid field is reported", async () => {
  const { status, body } = await app.api("POST", URL, { sku: "x", name: "A", price: -1, categoryId: 1 });
  assert.equal(status, 400);
  assert.deepEqual(body.errors.map((e) => e.field).sort(), ["name", "price", "sku"]);
});

test("update: empty body and unknown fields -> 400", async () => {
  assert.equal((await app.api("PATCH", `${URL}/1`, {})).status, 400);
  assert.equal((await app.api("PATCH", `${URL}/1`, { id: 99 })).status, 400);
});

test("database errors become HTTP errors", async () => {
  assert.equal((await app.api("POST", URL, { ...NEW, sku: "LAP-001" })).status, 409); // UNIQUE
  assert.equal((await app.api("POST", URL, { ...NEW, categoryId: 999 })).status, 400); // foreign key
  assert.equal((await app.api("DELETE", `${URL}/1`)).status, 409); // used in an order
});

test("broken JSON -> 400, not JSON -> 415, unknown route -> 404", async () => {
  const broken = await app.api("POST", URL, "{name: x}");
  assert.equal(broken.status, 400);
  assert.equal(broken.body.detail, "Invalid JSON body");
  assert.equal((await app.api("POST", URL, "hi", { "Content-Type": "text/plain" })).status, 415);
  assert.equal((await app.api("GET", "/api/v1/nothing")).status, 404);
});
