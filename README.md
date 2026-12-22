# E-commerce API

Starter project for **Advanced Web Programming**: the REST API of an online shop, built with
Node.js, Express 5 and PostgreSQL.

The database has all the tables, but only **`products`** has an API. It is the complete example:
CRUD, validation, error handling, tests and Swagger. You build the other tables the same way.

## 1. Check your tools

| Command | You need |
|---|---|
| `node -v` | v22 or newer |
| `npm -v` | v10 or newer |
| `git --version` | any recent version |
| `docker --version` | any recent version |
| `docker compose version` | v2 or newer |
| `docker ps` | a table, not an error (an error means Docker Desktop is not running) |

Wrong Node.js version? With [nvm](https://github.com/nvm-sh/nvm) or
[nvm-windows](https://github.com/coreybutler/nvm-windows):

```bash
nvm install 22
nvm use 22
node -v
```

## 2. Run the project

```bash
npm install            # install the packages
cp .env.example .env   # create your settings file
npm run db:up          # start PostgreSQL in Docker
npm run db:reset       # create the tables and add sample data
npm run dev            # start the API, restarts when you save
```

## 3. Check that it works

| Open | You should see |
|---|---|
| http://localhost:3000/health | `{"status":"ok"}` |
| http://localhost:3000/docs | Swagger UI: try every endpoint here |
| http://localhost:3000 | a page with the list of products |

In a second terminal:

```bash
npm test
```

The last lines must say `fail 0`. The tests use their own database (`shop_test`), so your data is safe.

## All commands

| Command | What it does |
|---|---|
| `npm run dev` | start the API with automatic restart |
| `npm start` | start the API without automatic restart |
| `npm test` | run the tests |
| `npm run db:up` | start PostgreSQL |
| `npm run db:down` | stop PostgreSQL (your data stays) |
| `npm run db:reset` | **delete all data**, then create the tables and sample data again |
| `docker compose exec db psql -U app -d shop` | open psql; try `\dt`, `\d products`, and `\q` to quit |

## Project structure

```
e-commerce/
├── db/
│   ├── schema.sql                all tables, constraints and indexes
│   └── seed.sql                  sample data
├── public/index.html             static page
├── scripts/reset-db.js           npm run db:reset
├── src/
│   ├── server.js                 starts and stops the server
│   ├── app.js                    builds the app: middleware -> routes -> errors
│   ├── config.js                 settings from .env
│   ├── db.js                     PostgreSQL pool and withTransaction()
│   ├── docs.js                   Swagger UI at /docs
│   ├── errors.js                 AppError, ValidationError, NotFoundError, ...
│   ├── middleware/
│   │   ├── logger.js             one line per request
│   │   ├── requireJson.js        415 when the body is not JSON
│   │   ├── validate.js           checks params, query and body with Zod
│   │   └── errors.js             404 handler and the error handler
│   ├── routes/
│   │   ├── index.js              /api/v1: add your routers here
│   │   └── products.routes.js    HTTP: request in, response out
│   ├── repositories/
│   │   └── products.repo.js      SQL: the only file with product queries
│   └── schemas/
│       ├── common.js             id, page, limit, sort
│       └── product.schema.js     what a valid product looks like
├── tests/
│   ├── helper.js                 starts the app with a test database
│   └── products.test.js          API tests
├── docker-compose.yml            PostgreSQL
├── openapi.yaml                  the API description behind /docs
├── .env.example                  copy to .env
└── package.json
```

A request travels through the files in this order:

```
logger -> express.json -> routes/index.js -> requireJson -> validate -> route handler -> repository -> PostgreSQL
                                                 any error -> middleware/errors.js -> JSON answer
```

## Where to find each topic

| Topic | Course | In this project |
|---|---|---|
| ES modules, destructuring, spread | Weeks 2-3 | every file |
| Classes, inheritance, custom errors | Lab 3 | `src/errors.js` |
| async / await, `Promise.all` | Week 4 | `list()` in `src/repositories/products.repo.js` |
| `fetch` and the DOM | Lab 4 | `public/index.html` |
| npm scripts, `.env`, `path`, `fs`, `process` | Lecture 5 | `package.json`, `src/config.js`, `scripts/reset-db.js`, `src/server.js` |
| Express app, routers, static files | Lecture 6 | `src/app.js`, `src/routes/` |
| Middleware: application and route level | Lecture 6 | `src/middleware/` |
| 404 handler and error handler | Lecture 6 | `src/middleware/errors.js` |
| CRUD, status codes, `Location` | Lecture 7, Lab 6 | `src/routes/products.routes.js` |
| Validation with Zod | Lecture 7, Lab 6 | `src/schemas/`, `src/middleware/validate.js` |
| Filter, sort, pagination | Lecture 7, Lab 6 | `list()` in `src/repositories/products.repo.js` |
| Versioning, OpenAPI and Swagger | Lecture 7, Lab 6 | `src/routes/index.js`, `openapi.yaml`, `src/docs.js` |
| Tables, keys, constraints, indexes | Lecture 8 | `db/schema.sql` |
| Pool, `$1` parameters, JOIN, GROUP BY | Lecture 8 | `src/db.js`, `src/repositories/products.repo.js` |
| Transactions | Lecture 8 | `withTransaction()` in `src/db.js` |
| Database errors to HTTP codes | Lecture 8 | `src/middleware/errors.js` |

## Database

```
categories 1 ──── N products
customers  1 ──── N orders
orders     N ──── M products     (join table: order_items)
```

Read `db/schema.sql` for the columns and rules.

## Endpoints

| Method | URL | Success | Errors |
|---|---|---|---|
| GET | `/api/v1/products?q=&categoryId=&minPrice=&maxPrice=&sort=&page=&limit=` | 200 `{ data, meta }` | 400 |
| GET | `/api/v1/products/stats` | 200 | |
| GET | `/api/v1/products/:id` | 200 | 400, 404 |
| POST | `/api/v1/products` | 201 + `Location` | 400, 409 duplicate sku, 415 |
| PATCH | `/api/v1/products/:id` | 200 | 400, 404, 409, 415 |
| DELETE | `/api/v1/products/:id` | 204 | 400, 404, 409 product is in an order |

`sort` accepts `id`, `name`, `price`, `stock`; put `-` in front for descending, e.g. `sort=-price`.

Every error has the same shape (RFC 9457). `errors` is only there when validation fails:

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "Request validation failed",
  "instance": "/api/v1/products",
  "errors": [{ "in": "query", "field": "page", "message": "Too small: expected number to be >=1" }]
}
```

### Try these in Swagger

1. `POST /products` with this body returns **201**:
   ```json
   { "categoryId": 3, "sku": "ACC-010", "name": "HD Webcam", "price": 49.99, "stock": 20 }
   ```
2. `POST /products` with this body returns **400** and lists three wrong fields:
   ```json
   { "categoryId": 3, "sku": "wrong", "name": "A", "price": -5 }
   ```
3. `PATCH /products/1` with `{ "stock": 15 }` returns **200**.
4. `GET /products/9999` returns **404**.

## Your tasks

| # | Table | Endpoints | Rules |
|---|---|---|---|
| 1 | `categories` | CRUD | Duplicate name: 409. Deleting a category that has products: 409. |
| 2 | `customers` | CRUD | Duplicate email: 409. |
| 3 | `orders` | `GET /orders`, `GET /orders/:id` with its items | JOIN `orders`, `order_items` and `products`; calculate the total. |
| 4 | `orders` | `POST /orders` with `{ customerId, items: [{ productId, quantity }] }` | Use `withTransaction` from `src/db.js`: insert the order and its items, and reduce the stock. Not enough stock: 422 and nothing is saved. |
| 5 | `orders` | `PATCH /orders/:id` with `{ status }` | A shipped order cannot be cancelled: 422. |

For each table, copy the `products` files and change them, in this order:

1. `src/schemas/<name>.schema.js`: what is valid?
2. `src/repositories/<name>.repo.js`: the SQL. Values always as `$1`, `$2`.
3. `src/routes/<name>.routes.js`: the endpoints.
4. `src/routes/index.js`: add `v1.use("/<name>", ...)`.
5. `openapi.yaml`: describe the endpoints, then check `/docs`.
6. `tests/<name>.test.js`: test one success and every error.

Work on a branch and open a pull request:

```bash
git switch -c feature/<name>
git add .
git status             # .env and node_modules must not be in the list
git commit -m "Add <name> CRUD"
git push -u origin feature/<name>
```

### Checklist

- [ ] `npm test` shows `fail 0`
- [ ] every new endpoint is in Swagger
- [ ] correct status codes: 200, 201, 204, 400, 404, 409, 422
- [ ] no values inside SQL text, only `$1`, `$2`
- [ ] `.env` and `node_modules` are not in Git

## Problems?

| Message | Fix |
|---|---|
| `.env: not found` | `cp .env.example .env` |
| `503 The database is not available` or `ECONNREFUSED` | start Docker Desktop, then `npm run db:up` |
| `relation "products" does not exist` | `npm run db:reset` |
| `EADDRINUSE` | port 3000 is busy: stop the other program or change `PORT` in `.env` |
| `port is already allocated` | port 5440 is busy: change it in `docker-compose.yml` and in `.env` |

No Docker? Install PostgreSQL, create a user and a database, and put their values in `DATABASE_URL` in `.env`.
The user needs the `CREATEDB` permission for `npm test`.
