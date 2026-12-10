import { Router } from "express";
import type { FilterQuery, SortOrder } from "mongoose";
import { z } from "zod";
import type { Cache } from "../cache";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { HttpError, asyncHandler } from "../middleware/errorHandler";
import { Product, type ProductDocument } from "../models/Product";

const listQuerySchema = z.object({
  q: z.string().trim().min(1).max(120).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  brand: z.string().trim().min(1).max(60).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "rating", "name"]).default("newest"),
  page: z.coerce.number().int().min(1).max(500).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(12),
});

const productBodySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be lowercase words separated by hyphens"),
  name: z.string().trim().min(2).max(140),
  description: z.string().trim().min(10).max(2000),
  price: z.number().min(0).max(1_000_000),
  currency: z.string().trim().length(3).default("USD"),
  category: z.string().trim().min(2).max(60),
  brand: z.string().trim().min(1).max(60),
  stock: z.number().int().min(0).max(100_000),
  rating: z.number().min(0).max(5).default(0),
  imageUrl: z.string().url(),
  tags: z.array(z.string().trim().min(1).max(30)).max(12).default([]),
});

const SORT_SPECS: Record<string, Record<string, SortOrder>> = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1, createdAt: -1 },
  name: { name: 1 },
};

const CACHE_PREFIX = "products:";

export interface ProductsRouterOptions {
  cache: Cache;
  jwtSecret: string;
  cacheTtlSeconds?: number;
}

export function productsRouter(options: ProductsRouterOptions): Router {
  const router = Router();
  const ttl = options.cacheTtlSeconds ?? 60;
  const auth = requireAuth(options.jwtSecret);

  /** Every write invalidates the whole catalogue prefix: cheap, and impossible to get subtly wrong. */
  const invalidate = () => options.cache.deleteByPrefix(CACHE_PREFIX);

  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const query = listQuerySchema.parse(req.query);
      const key = `${CACHE_PREFIX}list:${JSON.stringify(query)}`;

      const cached = await options.cache.get(key);
      if (cached) {
        res.setHeader("X-Cache", "hit");
        res.json(JSON.parse(cached));
        return;
      }

      const filter: FilterQuery<ProductDocument> = {};
      if (query.q) {
        // Mongo's $text matches whole words only, so a shopper typing "skil" or
        // "pan" got nothing back. Match every word as a prefix of a word in any
        // searchable field instead, and require all of them to match somewhere.
        const fields = ["name", "description", "tags", "category", "brand", "material", "slug"];
        const escape = (term: string) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$and = query.q
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 8)
          .map((term) => {
            const pattern = new RegExp(`\\b${escape(term)}`, "i");
            // A three-letter term such as "pan" would otherwise land on any word
            // that merely starts with it ("panel"), so short terms match the
            // product's own labels and only longer ones reach the description.
            const searched = term.length >= 4 ? fields : fields.filter((field) => field !== "description");
            return {
              $or: searched.map((field) => ({ [field]: pattern })),
            } as FilterQuery<ProductDocument>;
          });
      }
      if (query.category) filter.category = query.category;
      if (query.brand) filter.brand = query.brand;
      if (query.minPrice !== undefined || query.maxPrice !== undefined) {
        const price: Record<string, number> = {};
        if (query.minPrice !== undefined) price.$gte = query.minPrice;
        if (query.maxPrice !== undefined) price.$lte = query.maxPrice;
        filter.price = price;
      }

      const [items, total] = await Promise.all([
        Product.find(filter)
          .sort(SORT_SPECS[query.sort] ?? SORT_SPECS.newest)
          .skip((query.page - 1) * query.limit)
          .limit(query.limit)
          .lean(),
        Product.countDocuments(filter),
      ]);

      const payload = {
        items,
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.max(1, Math.ceil(total / query.limit)),
      };
      await options.cache.set(key, JSON.stringify(payload), ttl);
      res.setHeader("X-Cache", "miss");
      res.json(payload);
    }),
  );

  router.get(
    "/categories",
    asyncHandler(async (_req, res) => {
      const key = `${CACHE_PREFIX}categories`;
      const cached = await options.cache.get(key);
      if (cached) {
        res.setHeader("X-Cache", "hit");
        res.json(JSON.parse(cached));
        return;
      }
      const categories = (await Product.distinct("category")).sort();
      const payload = { categories };
      await options.cache.set(key, JSON.stringify(payload), ttl * 5);
      res.setHeader("X-Cache", "miss");
      res.json(payload);
    }),
  );

  router.get(
    "/:slug",
    asyncHandler(async (req, res) => {
      const key = `${CACHE_PREFIX}item:${req.params.slug}`;
      const cached = await options.cache.get(key);
      if (cached) {
        res.setHeader("X-Cache", "hit");
        res.json(JSON.parse(cached));
        return;
      }
      const product = await Product.findOne({ slug: req.params.slug }).lean();
      if (!product) throw new HttpError(404, "Product not found", "product_not_found");
      const payload = { product };
      await options.cache.set(key, JSON.stringify(payload), ttl);
      res.setHeader("X-Cache", "miss");
      res.json(payload);
    }),
  );

  router.post(
    "/",
    auth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const body = productBodySchema.parse(req.body);
      const product = await Product.create(body);
      await invalidate();
      res.status(201).json({ product });
    }),
  );

  router.patch(
    "/:slug",
    auth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const body = productBodySchema.partial().parse(req.body);
      const product = await Product.findOneAndUpdate({ slug: req.params.slug }, body, {
        new: true,
        runValidators: true,
      });
      if (!product) throw new HttpError(404, "Product not found", "product_not_found");
      await invalidate();
      res.json({ product });
    }),
  );

  router.delete(
    "/:slug",
    auth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const deleted = await Product.findOneAndDelete({ slug: req.params.slug });
      if (!deleted) throw new HttpError(404, "Product not found", "product_not_found");
      await invalidate();
      res.status(204).send();
    }),
  );

  return router;
}
