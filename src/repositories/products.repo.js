// The ONLY file with SQL for products. Routes call these functions.
// Every value from a request is sent as $1, $2, ... never inside the SQL text.
import { pool } from "../db.js";

// Database names (snake_case) -> API names (camelCase).
// pg returns NUMERIC as a string to keep it exact; ::float makes it a JSON number.
const SELECT_PRODUCT = `
  SELECT p.id, p.sku, p.name, p.description, p.price::float AS price, p.stock,
         p.category_id AS "categoryId", c.name AS "categoryName",
         p.created_at AS "createdAt"
  FROM products p
  JOIN categories c ON c.id = p.category_id`;

// The columns a client may write: field in the API -> column in the table
const COLUMNS = {
  categoryId: "category_id",
  sku: "sku",
  name: "name",
  description: "description",
  price: "price",
  stock: "stock",
};

export async function list({ q, categoryId, minPrice, maxPrice, sort, page, limit }) {
  // A filter that was not sent is NULL, and "NULL IS NULL" keeps every row
  const where = `
    WHERE ($1::text IS NULL OR p.name ILIKE '%' || $1 || '%')
      AND ($2::int IS NULL OR p.category_id = $2)
      AND ($3::numeric IS NULL OR p.price >= $3)
      AND ($4::numeric IS NULL OR p.price <= $4)`;
  const filters = [q, categoryId, minPrice, maxPrice];

  // A column name cannot be a $ parameter. This is safe only because the
  // Zod schema allows a fixed list of sort fields.
  const direction = sort.startsWith("-") ? "DESC" : "ASC";
  const orderBy = `ORDER BY p.${sort.replace("-", "")} ${direction}, p.id`;

  // Two independent queries: run them at the same time (Lecture 4)
  const [products, count] = await Promise.all([
    pool.query(`${SELECT_PRODUCT} ${where} ${orderBy} LIMIT $5 OFFSET $6`, [
      ...filters,
      limit,
      (page - 1) * limit,
    ]),
    pool.query(`SELECT COUNT(*)::int AS total FROM products p ${where}`, filters),
  ]);

  const { total } = count.rows[0];
  return {
    data: products.rows,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

// Products per category. LEFT JOIN also keeps the categories without products.
export async function stats() {
  const { rows } = await pool.query(`
    SELECT c.name AS category,
           COUNT(p.id)::int AS products,
           COALESCE(SUM(p.stock), 0)::int AS "totalStock",
           ROUND(AVG(p.price), 2)::float AS "averagePrice"
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id, c.name
    ORDER BY c.name`);
  return rows;
}

// Returns undefined when the product does not exist
export async function findById(id) {
  const { rows } = await pool.query(`${SELECT_PRODUCT} WHERE p.id = $1`, [id]);
  return rows[0];
}

export async function create({ categoryId, sku, name, description, price, stock }) {
  const { rows } = await pool.query(
    `INSERT INTO products (category_id, sku, name, description, price, stock)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [categoryId, sku, name, description, price, stock],
  );
  return findById(rows[0].id); // read it again to include the category name
}

export async function update(id, changes) {
  // { price: 10, stock: 3 } -> "price = $1, stock = $2"
  const fields = Object.keys(changes);
  const set = fields.map((field, i) => `${COLUMNS[field]} = $${i + 1}`).join(", ");

  const { rowCount } = await pool.query(
    `UPDATE products SET ${set} WHERE id = $${fields.length + 1}`,
    [...Object.values(changes), id],
  );
  return rowCount === 0 ? undefined : findById(id);
}

// Returns false when the product does not exist
export async function remove(id) {
  const { rowCount } = await pool.query("DELETE FROM products WHERE id = $1", [id]);
  return rowCount > 0;
}
