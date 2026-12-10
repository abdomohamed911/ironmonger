import { Types } from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { signToken } from "../src/middleware/auth";
import { Product } from "../src/models/Product";
import { TEST_JWT_SECRET, buildApp, clearDatabase, register, startDatabase, stopDatabase } from "./helpers";

let context: ReturnType<typeof buildApp>;

const product = (overrides: Record<string, unknown> = {}) => ({
  slug: "sample-widget",
  name: "Sample Widget",
  description: "A widget used by the test suite, described at enough length to pass validation.",
  price: 19.99,
  category: "Electronics",
  brand: "Volt",
  stock: 10,
  rating: 4.5,
  imageUrl: "https://example.com/widget.png",
  tags: ["test"],
  ...overrides,
});

function adminToken(): string {
  return signToken(
    { sub: new Types.ObjectId().toString(), email: "admin@example.com", role: "admin" },
    TEST_JWT_SECRET,
    "1h",
  );
}

beforeAll(async () => {
  await startDatabase();
  await Product.init();
});

afterAll(async () => {
  await stopDatabase();
});

beforeEach(async () => {
  await clearDatabase();
  context = buildApp();
  await Product.create([
    product({ slug: "cheap-lamp", name: "Cheap Lamp", price: 9.99, category: "Office", brand: "Quill", rating: 3.9 }),
    product({ slug: "mid-lamp", name: "Mid Lamp", price: 49.99, category: "Office", brand: "Quill", rating: 4.4 }),
    product({ slug: "pricey-lamp", name: "Pricey Lamp", price: 129.99, category: "Office", brand: "Meridian", rating: 4.9 }),
    product({ slug: "usb-hub", name: "USB Hub", price: 24.5, category: "Electronics", brand: "Volt", rating: 4.1 }),
  ]);
});

describe("GET /api/products", () => {
  it("returns a page of products with pagination metadata", async () => {
    const response = await request(context.app).get("/api/products?limit=2&page=1");

    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(2);
    expect(response.body.total).toBe(4);
    expect(response.body.pages).toBe(2);
    expect(response.body.page).toBe(1);
  });

  it("serves the second request from cache", async () => {
    const first = await request(context.app).get("/api/products?limit=2");
    expect(first.headers["x-cache"]).toBe("miss");

    const second = await request(context.app).get("/api/products?limit=2");
    expect(second.headers["x-cache"]).toBe("hit");
    expect(second.body).toEqual(first.body);
    expect(context.cache.size).toBeGreaterThan(0);
  });

  it("filters by category", async () => {
    const response = await request(context.app).get("/api/products?category=Office");
    expect(response.body.total).toBe(3);
    expect(response.body.items.every((item: { category: string }) => item.category === "Office")).toBe(true);
  });

  it("filters by price range", async () => {
    const response = await request(context.app).get("/api/products?minPrice=20&maxPrice=60");
    expect(response.body.items.map((item: { slug: string }) => item.slug).sort()).toEqual(["mid-lamp", "usb-hub"]);
  });

  it("sorts by price ascending", async () => {
    const response = await request(context.app).get("/api/products?sort=price_asc");
    const prices = response.body.items.map((item: { price: number }) => item.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it("sorts by name ascending", async () => {
    const response = await request(context.app).get("/api/products?sort=name");
    const names = response.body.items.map((item: { name: string }) => item.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(names[0]).toBe("Cheap Lamp");
  });

  it("rejects an unknown sort value", async () => {
    const response = await request(context.app).get("/api/products?sort=cheapest");
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("validation_failed");
  });

  it("searches the text index", async () => {
    const response = await request(context.app).get("/api/products?q=USB");
    expect(response.body.items.map((item: { slug: string }) => item.slug)).toEqual(["usb-hub"]);
  });

  it("matches the start of a word for a term of four letters or more", async () => {
    const whole = await request(context.app).get("/api/products?q=lamp");
    expect(whole.body.total).toBe(3);

    const partial = await request(context.app).get("/api/products?q=chea");
    expect(partial.body.items.map((item: { slug: string }) => item.slug)).toEqual(["cheap-lamp"]);
  });

  it("matches a short term only as a whole word", async () => {
    await Product.create([
      product({
        slug: "steel-pan",
        name: "Steel Skillet",
        description: "A ten-inch cooking surface with a helper handle, seasoned and ready.",
        tags: ["pan", "skillet"],
      }),
      product({
        slug: "canvas-pack",
        name: "Canvas Pack",
        description: "Waxed canvas with a leather flap and a padded back panel.",
        tags: ["bag"],
      }),
    ]);

    const response = await request(context.app).get("/api/products?q=pan");
    expect(response.body.items.map((item: { slug: string }) => item.slug)).toEqual(["steel-pan"]);
  });

  it("rejects an out-of-range limit", async () => {
    const response = await request(context.app).get("/api/products?limit=500");
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("validation_failed");
  });
});

describe("GET /api/products/:slug", () => {
  it("returns one product and caches it", async () => {
    const first = await request(context.app).get("/api/products/usb-hub");
    expect(first.status).toBe(200);
    expect(first.body.product.name).toBe("USB Hub");
    expect(first.headers["x-cache"]).toBe("miss");

    const second = await request(context.app).get("/api/products/usb-hub");
    expect(second.headers["x-cache"]).toBe("hit");
  });

  it("404s for an unknown slug", async () => {
    const response = await request(context.app).get("/api/products/nope");
    expect(response.status).toBe(404);
    expect(response.body.error).toBe("product_not_found");
  });
});

describe("GET /api/products/categories", () => {
  it("lists distinct categories", async () => {
    const response = await request(context.app).get("/api/products/categories");
    expect(response.status).toBe(200);
    expect(response.body.categories).toEqual(["Electronics", "Office"]);
  });
});

describe("admin product writes", () => {
  it("requires a token", async () => {
    const response = await request(context.app).post("/api/products").send(product({ slug: "new-thing" }));
    expect(response.status).toBe(401);
  });

  it("forbids a customer token", async () => {
    const { token } = await register(context.app);
    const response = await request(context.app)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send(product({ slug: "new-thing" }));
    expect(response.status).toBe(403);
    expect(response.body.error).toBe("forbidden");
  });

  it("creates a product and invalidates the cached list", async () => {
    await request(context.app).get("/api/products?limit=2");
    expect(context.cache.size).toBeGreaterThan(0);

    const created = await request(context.app)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken()}`)
      .send(product({ slug: "new-thing", name: "New Thing" }));

    expect(created.status).toBe(201);
    expect(created.body.product.slug).toBe("new-thing");
    expect(context.cache.size).toBe(0);

    const list = await request(context.app).get("/api/products?limit=2");
    expect(list.headers["x-cache"]).toBe("miss");
  });

  it("rejects an invalid body", async () => {
    const response = await request(context.app)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken()}`)
      .send({ slug: "Bad Slug", name: "x" });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("validation_failed");
  });

  it("updates and deletes by slug", async () => {
    const patched = await request(context.app)
      .patch("/api/products/usb-hub")
      .set("Authorization", `Bearer ${adminToken()}`)
      .send({ price: 21.0 });
    expect(patched.status).toBe(200);
    expect(patched.body.product.price).toBe(21);

    const removed = await request(context.app)
      .delete("/api/products/usb-hub")
      .set("Authorization", `Bearer ${adminToken()}`);
    expect(removed.status).toBe(204);
    expect(await Product.countDocuments({ slug: "usb-hub" })).toBe(0);
  });
});
