/**
 * In-browser stand-in for the Express API, used only by the static demo build
 * (VITE_DEMO=1). It keeps the same shapes and the same rules the real API
 * enforces: prices come from the catalogue, stock cannot go below zero, and a
 * missing token means 401. The signed-in user and the orders placed are kept in
 * the browser's storage, so a reload does not sign you out or empty your orders;
 * the catalogue and its stock reset on reload.
 */
import { CATALOGUE } from "../data/catalogue";
import { ApiError } from "./client";
import type {
  AuthUser,
  CartDto,
  ListParams,
  Order,
  OrderLineInput,
  Product,
  ProductList,
  ShippingAddress,
  StoreApi,
  WishlistDto,
} from "./client";

function buildCatalogue(): Product[] {
  return CATALOGUE.map((item, index) => ({
    _id: `demo-${index}`,
    slug: item.slug,
    name: item.name,
    description: item.description,
    price: item.price,
    currency: "USD",
    category: item.category,
    brand: "Ironmonger",
    stock: item.stock,
    rating: 0,
    imageUrl: "",
    art: item.art,
    material: item.material,
    colours: item.colours,
    sizes: item.sizes,
    reviews: item.reviews,
    compareAtPrice: item.compareAtPrice,
    badge: item.badge,
    tags: item.tags,
  }));
}

function sortItems(items: Product[], sort: string | undefined): Product[] {
  if (sort === "price_asc") return items.sort((a, b) => a.price - b.price);
  if (sort === "price_desc") return items.sort((a, b) => b.price - a.price);
  if (sort === "name") return items.sort((a, b) => a.name.localeCompare(b.name));
  return items;
}

function matchesQuery(product: Product, needle: string): boolean {
  return (
    product.name.toLowerCase().includes(needle) ||
    product.description.toLowerCase().includes(needle) ||
    product.tags.some((tag) => tag.toLowerCase().includes(needle))
  );
}

const USER_KEY = "storefront.demo.user";
const ORDERS_KEY = "storefront.demo.orders";

function readStored<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeStored(key: string, value: unknown): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage can be blocked; the demo then keeps working in memory */
  }
}

export function createMockApi(): StoreApi {
  const catalogue = buildCatalogue();
  const orders: Order[] = readStored<Order[]>(ORDERS_KEY) ?? [];
  let currentUser: AuthUser | null = readStored<AuthUser>(USER_KEY);

  function requireUser(): AuthUser {
    if (!currentUser) throw new ApiError(401, "unauthorized", "Sign in to continue.");
    return currentUser;
  }

  let cartLines: { key: string; productId: string; quantity: number; colour?: string; size?: string }[] = [];
  let wishlistIds: string[] = [];

  function priceFor(product: Product, size?: string): number {
    const delta = size ? product.sizes?.find((option) => option.name === size)?.priceDelta ?? 0 : 0;
    return Math.round((product.price + delta) * 100) / 100;
  }

  function wishlistSnapshot(): WishlistDto {
    const items = wishlistIds.flatMap((id) => {
      const product = catalogue.find((item) => item._id === id);
      return product ? [{ ...product }] : [];
    });
    return { items, count: items.length };
  }

  function cartSnapshot(): CartDto {
    const items = cartLines.flatMap((line) => {
      const product = catalogue.find((item) => item._id === line.productId);
      if (!product) return [];
      return [
        {
          productId: product._id,
          slug: product.slug,
          name: product.name,
          imageUrl: product.imageUrl,
          unitPrice: priceFor(product, line.size),
          quantity: line.quantity,
          lineTotal: Math.round(priceFor(product, line.size) * line.quantity * 100) / 100,
          stock: product.stock,
          currency: product.currency,
          colour: line.colour,
          size: line.size,
        },
      ];
    });
    return {
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      total: Math.round(items.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100,
      currency: "USD",
    };
  }

  return {
    async listProducts(params: ListParams): Promise<ProductList> {
      const limit = params.limit ?? 12;
      const page = params.page ?? 1;
      let items = [...catalogue];

      if (params.q) {
        const needle = params.q.toLowerCase();
        items = items.filter((product) => matchesQuery(product, needle));
      }
      if (params.category) {
        items = items.filter((product) => product.category === params.category);
      }

      items = sortItems(items, params.sort);
      const total = items.length;

      return {
        items: items.slice((page - 1) * limit, page * limit).map((product) => ({ ...product })),
        page,
        limit,
        total,
        pages: Math.max(1, Math.ceil(total / limit)),
      };
    },

    async getProduct(slug: string): Promise<{ product: Product }> {
      const product = catalogue.find((item) => item.slug === slug);
      if (!product) throw new ApiError(404, "product_not_found", "That item is not in the catalogue.");
      return { product: { ...product } };
    },

    async listCategories(): Promise<{ categories: string[] }> {
      return { categories: [...new Set(catalogue.map((product) => product.category))].sort() };
    },

    async login(email: string, password: string): Promise<{ token: string; user: AuthUser }> {
      if (!email.includes("@") || password.length < 1) {
        throw new ApiError(401, "invalid_credentials", "That email and password do not match.");
      }
      currentUser = {
        id: "demo-user",
        email,
        name: email.split("@")[0] ?? "Shopper",
        role: "customer",
      };
      writeStored(USER_KEY, currentUser);
      return { token: "demo-token", user: currentUser };
    },

    async register(
      email: string,
      password: string,
      name: string,
      marketingOptIn = false,
    ): Promise<{ token: string; user: AuthUser }> {
      if (!email.includes("@")) {
        throw new ApiError(400, "validation_failed", "Enter a valid email address.");
      }
      if (password.length < 8) {
        throw new ApiError(400, "validation_failed", "Passwords need at least 8 characters.");
      }
      writeStored("storefront.demo.marketing", marketingOptIn);
      currentUser = { id: "demo-user", email, name: name || "Shopper", role: "customer" };
      writeStored(USER_KEY, currentUser);
      return { token: "demo-token", user: currentUser };
    },

    async me(): Promise<{ user: AuthUser }> {
      return { user: requireUser() };
    },

    async createOrder(items: OrderLineInput[], shippingAddress: ShippingAddress): Promise<{ order: Order }> {
      requireUser();
      if (items.length === 0) throw new ApiError(400, "empty_order", "There is nothing to order.");

      let total = 0;
      const lines = items.map((line) => {
        const product = catalogue.find((item) => item._id === line.productId);
        if (!product) {
          throw new ApiError(400, "unknown_product", "One or more items are no longer listed.");
        }
        if (product.stock < line.quantity) {
          throw new ApiError(409, "insufficient_stock", `Only ${product.stock} left of ${product.name}.`);
        }
        if (line.colour && !(product.colours ?? []).some((option) => option.name === line.colour)) {
          throw new ApiError(400, "unknown_variant", `${product.name} does not come in ${line.colour}.`);
        }
        if (line.size && !(product.sizes ?? []).some((option) => option.name === line.size)) {
          throw new ApiError(400, "unknown_variant", `${product.name} is not made in ${line.size}.`);
        }
        const unitPrice = priceFor(product, line.size);
        total += unitPrice * line.quantity;
        product.stock -= line.quantity;
        return {
          productId: product._id,
          name: product.name,
          unitPrice,
          quantity: line.quantity,
          colour: line.colour,
          size: line.size,
        };
      });

      const order: Order = {
        id: `HB-${1000 + orders.length + 1}`,
        status: "pending",
        total: Math.round(total * 100) / 100,
        currency: "USD",
        items: lines,
        shippingAddress,
        createdAt: new Date().toISOString(),
      };
      orders.unshift(order);
      writeStored(ORDERS_KEY, orders);
      return { order };
    },

    async myOrders(): Promise<{ orders: Order[] }> {
      requireUser();
      return { orders };
    },

    async getCart(): Promise<CartDto> {
      requireUser();
      return cartSnapshot();
    },

    async addToCart(productId: string, quantity: number, colour?: string, size?: string): Promise<CartDto> {
      requireUser();
      const product = catalogue.find((item) => item._id === productId);
      if (!product) throw new ApiError(404, "unknown_product", "That piece is no longer in the catalogue");
      if (colour && !(product.colours ?? []).some((option) => option.name === colour)) {
        throw new ApiError(400, "unknown_variant", `${product.name} does not come in ${colour}.`);
      }
      if (size && !(product.sizes ?? []).some((option) => option.name === size)) {
        throw new ApiError(400, "unknown_variant", `${product.name} is not made in ${size}.`);
      }
      const key = `${productId}::${colour ?? ""}::${size ?? ""}`;
      const existing = cartLines.find((line) => line.key === key);
      const next = (existing?.quantity ?? 0) + quantity;
      if (next > product.stock) {
        throw new ApiError(409, "insufficient_stock", `Only ${product.stock} left of ${product.name}`);
      }
      if (existing) existing.quantity = next;
      else cartLines.push({ key, productId, quantity, colour, size });
      return cartSnapshot();
    },

    async setCartQuantity(productId: string, quantity: number): Promise<CartDto> {
      requireUser();
      const line = cartLines.find((entry) => entry.productId === productId);
      if (!line) throw new ApiError(404, "not_in_cart", "That piece is not in the cart");
      if (quantity === 0) cartLines = cartLines.filter((entry) => entry !== line);
      else line.quantity = quantity;
      return cartSnapshot();
    },

    async removeFromCart(productId: string): Promise<CartDto> {
      requireUser();
      cartLines = cartLines.filter((entry) => entry.productId !== productId);
      return cartSnapshot();
    },

    async clearCart(): Promise<CartDto> {
      requireUser();
      cartLines = [];
      return cartSnapshot();
    },

    async getWishlist(): Promise<WishlistDto> {
      requireUser();
      return wishlistSnapshot();
    },

    async addToWishlist(productId: string): Promise<WishlistDto> {
      requireUser();
      const product = catalogue.find((item) => item._id === productId);
      if (!product) throw new ApiError(404, "unknown_product", "That piece is no longer in the catalogue");
      if (!wishlistIds.includes(productId)) wishlistIds = [...wishlistIds, productId];
      return wishlistSnapshot();
    },

    async removeFromWishlist(productId: string): Promise<WishlistDto> {
      requireUser();
      wishlistIds = wishlistIds.filter((id) => id !== productId);
      return wishlistSnapshot();
    },

    async clearWishlist(): Promise<WishlistDto> {
      requireUser();
      wishlistIds = [];
      return wishlistSnapshot();
    },
  };
}

