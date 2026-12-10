# Ironmonger: a full-stack storefront


**Live demo:** <https://abdomohamed911.github.io/ironmonger/>

![The storefront home page](screenshots/storefront.png)

A shop built end to end as a personal project: a React and TypeScript storefront, an Express API
with MongoDB and Redis behind it, JWT accounts with hashed passwords, a cart stored per account
with every price read server-side, orders that decrement stock atomically, Docker Compose for the
whole stack, and a k6 load script.

![A product page with colour and size options](screenshots/product-page.png)

**Try the interface:** <https://abdomohamed911.github.io/fullstack-ecommerce/>

That link is the static front-end build only. It runs against an in-browser mock of the API, not a
hosted server, so the data is sample data and nothing is persisted. The Express API in `api/` is
the real thing: it runs locally in the steps below and the test suite drives it over HTTP.

## What is in here

- **`web/`**: React 18 + TypeScript single-page app built with Vite: catalogue with search,
  category filter, sorting and pagination; product detail with colour and size options; cart and
  saved items that work signed out (browser only) and follow the account once signed in;
  checkout; order history; register/sign-in. Every one of those reads from the API; nothing is
  hard-coded in the page.
- **`api/`**: Express REST API in TypeScript: JWT auth with bcrypt password hashing,
  role-based middleware, product catalogue with a Redis read-through cache, order placement
  with atomic stock decrements, Zod request validation, centralised error handling.
- **`api/src/scripts/seedDesigned.ts`**: the seed the shop ships. Writes the 18 designed pieces
  from `api/src/data/designed.json`, each with its colours, sizes, art key and reviews, upserted
  by slug so a repeat run changes nothing.
- **`api/src/scripts/seed.ts`**: a deterministic 500-row generated catalogue across 9 categories,
  kept as a dev fixture for load and filter testing. It is not what the shop ships, and nothing a
  visitor can reach seeds it.
- **`docker-compose.yml`**: Mongo, Redis, the API and nginx serving the built SPA, with
  health checks and a one-shot catalogue seed on first start.
- **`loadtest/k6.js`**: smoke and ramping-load scenarios with thresholds.

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| UI | React 18, TypeScript, Vite, React Router | Fast dev loop, typed props, no framework magic hiding the data flow |
| API | Node 22, Express 4, TypeScript | Small surface, easy to read, familiar to anyone reviewing it |
| Data | MongoDB 7 + Mongoose 8 | Catalogue documents are heterogeneous; a text index covers search |
| Cache | Redis 7 (`ioredis`) | The catalogue read path is the hot path; 60s TTL plus prefix invalidation |
| Auth | `jsonwebtoken` + `bcryptjs` | Bearer tokens, hashes stored with `select: false` so they never leak into responses |
| Validation | Zod | One schema per request, errors mapped to a 400 with field detail |
| Load | k6 | Scriptable thresholds, nothing to install beyond the binary |

The fastest path is without Docker, because it needs no image build.

1. Install the API dependencies and start it on its own.

   ```bash
   cd api
   npm install
   cp ../.env.example .env        # set JWT_SECRET; MONGO_URI defaults to a local MongoDB
   npm run seed                   # the 18 designed pieces the shop shows
   npm run dev                    # http://localhost:4000/api/health
   ```

2. Start the storefront in a second terminal. The dev server proxies `/api` to port 4000.

   ```bash
   cd web
   npm install
   npm run dev                    # http://localhost:5173
   ```

3. Sign in or create an account on the site, add something to the cart, and place an order. No
   payment is taken and nothing ships.

Notes that matter:

- `MONGO_URI` is the only hard requirement. With no `REDIS_URL` the API falls back to an
  in-process cache that implements the same interface, so the app runs with just MongoDB.
- Where a host stores the credential one field at a time, `MONGO_USER`, `MONGO_PASSWORD` and
  `MONGO_HOST` compose the string instead, and `MONGO_DB` names the database (default
  `ironmonger`). The database name is part of the string on purpose: without it the driver
  connects to `test`, which the application user has no rights on.
- `npm run seed` writes the 18 designed pieces, upserted by slug, so a repeat run changes
  nothing. `npm run seed -- --reset` clears the collection first.
- `npm run seed:fixture` writes a separate 500-row generated catalogue for load and filter
  testing. It is a dev fixture and is not what the shop ships.

### With Docker

```bash
cp .env.example .env        # set JWT_SECRET
docker compose up --build
```

- Storefront: <http://localhost:8080>
- API: <http://localhost:4000/api/health>

The compose file is included so the whole stack can be started in one command. It was not run
while writing this README: the machine this was built on had no Docker, so the compose setup is
unverified beyond its shape.

On first start the API container waits for Mongo and Redis to report healthy, runs the seed
script (`SEED_ON_START=1`), then starts serving. Mongo data lives in the `mongo-data` volume,
so the catalogue survives restarts; `docker compose down -v` resets it.

## How it fits together

```
 browser ──► React SPA (Vite build, static files)
                │  fetch /api/...  with a bearer token
                ▼
            Express API ──► MongoDB (products, users, carts, saved items, orders)
                │
                └──► Redis cache in front of catalogue reads (60s TTL, prefix invalidation;
                     falls back to an in-process Map when REDIS_URL is unset)
```

- The front end holds no product data of its own: the catalogue, the cart, saved items, orders
  and the session all come from the API.
- The cart is keyed to the account. Every line is priced from the catalogue on the way out, with
  the chosen size's delta applied, so a price sent by the browser is ignored. A signed-out
  visitor's cart lives in the browser and is pushed to the account at sign-in.
- Order placement reads prices from the database and decrements stock with a conditional update,
  so two concurrent orders cannot both take the last unit.
- Passwords are hashed with bcrypt and the hash column is `select: false`, so it never appears in
  a response. Checkout card fields never leave the browser and are not stored.

## API

All routes are under `/api`. Authenticated routes take `Authorization: Bearer <token>`.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health` | – | Liveness plus database and cache status |
| POST | `/auth/register` | – | Create an account from `{ email, password, name, marketingOptIn? }`, returns a JWT |
| POST | `/auth/login` | – | Exchange credentials for a JWT |
| GET | `/auth/me` | user | Current account |
| GET | `/products` | – | List/search: `q`, `category`, `brand`, `minPrice`, `maxPrice`, `sort` (`newest`, `price_asc`, `price_desc`, `rating`, `name`), `page`, `limit` |
| GET | `/products/categories` | – | Distinct categories |
| GET | `/products/:slug` | – | One product |
| POST | `/products` | admin | Create a product |
| PATCH | `/products/:slug` | admin | Update a product |
| DELETE | `/products/:slug` | admin | Delete a product |
| GET | `/cart` | user | The caller's server-side cart, priced from the catalogue |
| POST | `/cart/items` | user | Add `{ productId, quantity, colour?, size? }`; merges onto the same line, and a colour or size the product does not offer is refused |
| PATCH | `/cart/items/:productId` | user | Set the quantity; `0` removes the line |
| DELETE | `/cart/items/:productId` | user | Remove the line |
| DELETE | `/cart` | user | Empty the cart |
| GET | `/wishlist` | user | Saved items, read back from the catalogue |
| POST | `/wishlist/items` | user | Save `{ productId }`; saving the same piece twice keeps one entry |
| DELETE | `/wishlist/items/:productId` | user | Remove one saved item |
| DELETE | `/wishlist` | user | Empty the saved list |
| POST | `/orders` | user | Place an order from `{ items: [{ productId, quantity }], shippingAddress }` |
| GET | `/orders/mine` | user | The caller's orders |
| GET | `/orders/:id` | owner/admin | One order |
| PATCH | `/orders/:id/status` | admin | Move an order through `pending → paid → shipped → cancelled` |

`X-Cache: hit|miss` on catalogue responses shows whether the read was served from Redis.

## Accounts

Two pages, `/login` and `/signup`, and a third at `/forgot-password`. They are the whole page:
a white ground, a centred column, the wordmark, one bold line naming the form, a sentence of
description, stacked full width fields with square corners and placeholder labels, a show/hide
control on the password, and one full width black button. No header, no footer, no floating
controls. The line under the button switches between the two forms and carries any `next` path
with it, so a shopper who signs in from checkout lands back on checkout.

The forms call `POST /auth/register` and `POST /auth/login` and keep the returned JWT in
`localStorage`; `GET /auth/me` restores the session on load. Everything else follows from the
account: the cart, the saved items and the orders are keyed to it (see "How it fits together").

Sign up sends one extra field, `marketingOptIn`, the state of the checkbox, and the API stores it
on the user record as `marketingOptIn`. Nothing sends mail yet; the flag is the record of the
choice.

`/forgot-password` does not reset anything. There is no mail sender in this project, so the page
says so and points at the shop. `POST /auth/register` and `POST /auth/login` are the only account
routes.

Where the front end looks for the API: `/api` on the same origin, which is what the Express app
serves. A separately hosted API is set at build time with `VITE_API_BASE`, for example
`VITE_API_BASE=https://ironmonger-api.onrender.com/api npm run build:demo`, and no code changes.

## Three decisions worth calling out

These are the parts that are usually wrong in a project like this:

1. **The client never sets a price.** `POST /orders` looks every product up by id, reads the
   price from the database, sums the total server-side, and ignores any price in the request
   body. A tampered cart cannot change what is charged.
2. **Stock cannot go negative under concurrency.** Each line is reserved with a conditional
   update (`{ _id, stock: { $gte: quantity } }` with `$inc: { stock: -quantity }`). If any line
   fails, the lines already reserved are released and the request returns `409`.
3. **Cache invalidation is coarse on purpose.** Every catalogue write and every order clears
   the whole `products:` prefix with `SCAN` + `DEL` (never `KEYS`). That costs a few extra
   database reads and cannot leave a stale price or stock number on screen.

Other details: passwords are hashed with bcrypt (cost 10) and the hash field is `select: false`;
login returns the same message for an unknown email and a wrong password; every request body is
validated with Zod before it reaches a model; unknown routes and thrown errors both end in the
same JSON error shape (`{ error, message }`).

## Tests

```bash
cd api && npm test
```

```bash
cd api && npm test     # 69 tests, 8 files
cd web && npm test     # 31 tests, 2 files
```

The API suite runs against a real MongoDB instance started in memory (`mongodb-memory-server`), so
the queries and indexes are the real thing:

| File | Covers |
| --- | --- |
| `tests/auth.test.ts` | registration, duplicate email, short password, login, wrong password, `/me` with and without a token |
| `tests/products.test.ts` | listing, pagination, cache miss then hit, category and price filters, sorting by price and name, rejected sort values, text search, 404s, admin-only writes, cache invalidation on write |
| `tests/orders.test.ts` | server-side pricing, stock decrement, refusing to oversell, unknown product, validation, per-user order isolation, admin status changes |
| `tests/cart.test.ts` | auth required on every cart route, empty start, prices taken from the catalogue rather than the request, repeat add merging onto one line, refusing more than stock, quantity patch and removal, one user never seeing another's cart, emptying the cart |
| `tests/variant.test.ts` | the chosen colour and size: the size delta moves the line price, an unoffered colour or size is refused in the cart and at checkout, two variants of one product stay two lines, and a variant survives from the cart through the order into order history |
| `tests/wishlist.test.ts` | auth required, empty start, saving, no duplicates, live catalogue price, remove and clear, unknown product, one shopper's list kept from another's, a deleted product dropping out |
| `tests/seed.test.ts` | the designed catalogue: 18 pieces with unique slugs, every one carrying an art key, a colour, a size and reviews, seeded into a database and seeded again without duplicates |
| `tests/cache.test.ts` | the in-memory cache: TTL expiry, prefix deletion |

The frontend suite is 31 tests. The frontend is type-checked and built (`npm run build` runs `tsc --noEmit` then `vite build`), and
its logic is unit-tested with Vitest:

```bash
cd web && npm test
```

| File | Covers |
| --- | --- |
| `tests/cart.test.ts` | merging a repeat add, clamping to stock, removing at zero, separate lines per variant, the colour and size kept on the line, size price differences, unit counts, totals without floating point drift |
| `tests/mock-api.test.ts` | pagination, category filter, search across names and tags, sorting, 404 on a missing item, 401 before sign-in, pricing and stock decrement on order, refusing to oversell, variant pricing and refusal, a variant carried into the order and its history, saved items saving, de-duplicating, removing and clearing |

There are no component or browser tests yet.

## Real end-to-end run

Run against the 500-row dev fixture (`npm run seed:fixture`) so pagination, search and the cache
have something to work on. The API was started on a real HTTP port and driven over HTTP (output
copied from the run):

```
seeded products: 500
GET /api/health -> 200 {"status":"ok","database":"up","cache":"memory"}
GET /api/products?limit=3&sort=price_asc -> 200 x-cache=miss total=500 pages=167
  first item: Sketchbook, A6, dot grid (13.99 USD)
same request again -> x-cache=hit
GET /api/products?q=knife -> 200 matches=18
GET /api/products/categories -> 200 Audio, Bags, Desk, Kitchen, Lighting, Outdoors, Stationery, Textiles, Tools
POST /api/auth/register -> 201 user=smoke-1796833565604@example.com
GET /api/cart -> 200 items=0
POST /api/cart/items -> 201 count=2 total=178
POST /api/cart/items (same product again) -> 201 count=3 total=267
POST /api/cart/items above stock -> 409 error=insufficient_stock
PATCH /api/cart/items/:id -> 200 count=5 total=526
DELETE /api/cart/items/:id -> 200 count=3 total=267
GET /api/cart without a token -> 401
POST /api/wishlist/items -> 201 count=1
GET /api/wishlist -> 200 items=1 price read from the catalogue
POST /api/orders -> 201 total=27.98 status=pending
stock for that product after ordering 2: 38
GET /api/orders/mine -> 200 orders=1
GET /api/auth/me without a token -> 401 unauthorized
```

## Load test

```bash
docker compose up -d          # or run the API however you like
k6 run loadtest/k6.js
BASE_URL=http://localhost:4000 k6 run loadtest/k6.js
```

The script runs a 1-VU smoke scenario for 20s, then ramps to 50 VUs over the next two minutes
against the three reads the storefront actually makes (list, search, detail). It asserts
`http_req_failed < 1%`, `p(95) < 400ms` and `p(99) < 900ms` for the load scenario, and writes a
full summary to `loadtest/summary.json`. Those thresholds are the pass/fail line I picked for a
cached read path on one machine, not measured results; run it on your own hardware to see where
it actually lands.

## Layout

```
fullstack-ecommerce/
  api/
    src/
      app.ts                 Express app factory (dependency-injected cache)
      index.ts               process entry point, graceful shutdown
      cache.ts               Cache interface, Redis and in-memory implementations
      config.ts              env parsing, fails fast on a missing JWT secret
      db.ts                  mongoose connection helpers
      middleware/            auth (JWT, roles) and error handling
      models/                Product, User, Order schemas and indexes
      routes/                auth, products, orders
      scripts/seedDesigned.ts  the 18 designed products the shop ships
      scripts/seed.ts        the 500-row generated dev fixture
      data/designed.json     the designed catalogue, exported from the storefront data
    tests/                   69 tests against an in-memory MongoDB
  web/
    src/api/client.ts        typed fetch client, token handling
    src/api/mock.ts          in-browser stand-in for the API, used by the demo build
    src/data/catalogue.ts    the 18 sample items the demo build serves
    src/components/          nav, footer, product card, drawn item illustrations
    src/context/             auth and cart providers
    src/pages/               Home, ProductDetail, Cart, Checkout, Orders, Login
    src/index.css            design tokens, components, responsive rules
  loadtest/k6.js
  docker-compose.yml
```

## The static demo build

`web/package.json` has a `build:demo` script that builds the same React app against an
in-browser mock of the API (`web/src/api/mock.ts`) and writes it to `docs/`, which is what
GitHub Pages serves. The mock keeps the API's rules: prices come from the catalogue, stock
cannot go below zero, and signing in is required before checkout. It demonstrates the
interface, not the backend.

The storefront covers the parts a shopper actually uses: a draggable 3D view of each product
(`@react-three/fiber`, built from primitives per product family, with lighting, contact shadows and
a colour that follows the swatch you pick), scroll reveals on the landing page, category tiles that
filter the grid, search, category and price filters, sorting, product pages with colour and size
variants, sample reviews and related items, a cart that keeps quantities and survives a reload,
saved items, and a three-step checkout (address, card, review) ending on an order confirmation.
Card details are typed into the page and never sent; payment is not implemented.

The demo catalogue is 18 hand-written items in `web/src/data/catalogue.ts`, and the product
illustrations are inline SVG drawn in `web/src/components/ItemArt.tsx`, one line-art style for the
whole shop, so nothing depends on stock photography or an image host. The seeded API catalogue is
larger and lives in `api/src/scripts/seed.ts`.

```bash
cd web && npm run build:demo
```

The deployed site is built against the live API instead, which is the same build with the API
base pointed at the server:

```bash
cd web && VITE_API_BASE=https://ironmonger-api.onrender.com/api npm run build:live
```

`build:live` writes to `docs/` exactly like `build:demo`, so Pages serves it the same way.

## Which catalogue the shop shows

`npm run seed` writes the 18 designed pieces, the same ones the static demo draws, with their
colours, sizes and art keys. That is what the deployed storefront lists, so every card shows the
same catalogue art as the demo and every product page offers the same colour and size pickers.

## Catalogue art: photographs or drawings

Every card, the product page and the buyer photos read their image from one map,
`web/src/data/renders.ts`, which picks a set with a single value:

```ts
export const CATALOGUE_ART: "photos" | "renders" = "photos";
```

`"photos"` is the photographed set in `web/src/assets/photos/crop/`, one 4:5 still per piece,
sourced from Pexels under the Pexels licence (free for commercial use, no payment, no attribution
required). `"renders"` is the drawn set baked from the 3D stage. Both sets stay in the repository,
so swapping back is that one line. `PHOTO-CREDITS.md` lists the photographer and the page each
licence was checked on, per piece.

`npm run seed:fixture` writes a separate 500-row generated catalogue for load and filter testing.
It is a dev fixture: it is only ever written by that command, and no route, script or request a
visitor can reach calls it.

## What is deliberately not built

- **No payments.** Checkout takes an address and a card-shaped form, creates an order in
  `pending`, and stops there. The card never leaves the browser and is never stored.
- **Nothing ships.** There is no fulfilment, no courier integration, no tracking.
- **No email.** No order confirmations, no password reset, no verification.
- **No review submission.** The reviews on each piece are catalogue copy.
- **One currency, no tax, no shipping rules.** The total is the sum of the line prices.
- **No rate limiting** in front of the API, and the JWT sits in `localStorage`.
- **The public demo is the front end only**, running against an in-browser mock.

## Known limits

- No payments. Checkout takes address and card details as a form, creates an order in `pending`,
  and never sends the card anywhere; there is no provider integration.
- The 3D models are built from three.js primitives per product family, not scanned meshes.
- Reviews are sample text written for the catalogue; there is no review submission.
- Single currency, and no tax or shipping calculation; the total is the sum of line prices.
- The JWT lives in `localStorage`, which is simple but readable by any script on the page. An
  httpOnly cookie with CSRF protection is the safer choice for a real store.
- The cache is read-through with coarse invalidation; at higher write volume per-document
  invalidation or shorter per-key TTLs would waste fewer reads.
- The cart and the saved items are stored per account on the server; a signed-out visitor's
  copies live in `localStorage` and are pushed to the server when they sign in.
- The 500-row dev fixture sells each size and finish as its own product, so those rows have no
  colour or size options. The shop's own 18 pieces do declare them.
- One service each, and no rate limiting in front of the API.