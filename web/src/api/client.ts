import type { ArtKey, Badge, ColourOption, Review, SizeOption } from "../data/catalogue";

export interface Product {
  _id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  brand: string;
  stock: number;
  rating: number;
  imageUrl: string;
  /** Present on the static demo build, which draws the goods instead of loading photos. */
  art?: ArtKey;
  material?: string;
  colours?: ColourOption[];
  sizes?: SizeOption[];
  reviews?: Review[];
  compareAtPrice?: number;
  badge?: Badge;
  tags: string[];
}

export interface ProductList {
  items: Product[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  /** The colour and size the shopper picked, when the piece has them. */
  colour?: string;
  size?: string;
}

export interface ShippingAddress {
  line1: string;
  city: string;
  country: string;
  postalCode: string;
}

export interface Order {
  id: string;
  status: string;
  total: number;
  currency: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "customer" | "admin";
}

import { createMockApi } from "./mock";

const TOKEN_KEY = "storefront.token";

/**
 * The API lives under /api when the front end and the server share an origin.
 * A separately hosted server sets VITE_API_BASE at build time, e.g.
 * https://ironmonger-api.onrender.com/api, and nothing else changes.
 */
const API_BASE = import.meta.env.VITE_API_BASE || "/api";

export function getToken(): string | null {
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (response.status === 204) return undefined as T;

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      response.status,
      (body as { error?: string }).error ?? "request_failed",
      (body as { message?: string }).message ?? `Request failed with ${response.status}`,
    );
  }
  return body as T;
}

export interface ListParams {
  q?: string;
  category?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

function toQuery(params: ListParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export interface CartLineDto {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  stock: number;
  currency: string;
  colour?: string;
  size?: string;
}

export interface CartDto {
  items: CartLineDto[];
  count: number;
  total: number;
  currency: string;
}

export interface WishlistDto {
  items: Product[];
  count: number;
}

/** A line the shopper wants to order: the piece, how many, and the variant. */
export interface OrderLineInput {
  productId: string;
  quantity: number;
  colour?: string;
  size?: string;
}

export interface StoreApi {
  listProducts(params: ListParams): Promise<ProductList>;
  getProduct(slug: string): Promise<{ product: Product }>;
  listCategories(): Promise<{ categories: string[] }>;
  login(email: string, password: string): Promise<{ token: string; user: AuthUser }>;
  register(
    email: string,
    password: string,
    name: string,
    marketingOptIn?: boolean,
  ): Promise<{ token: string; user: AuthUser }>;
  me(): Promise<{ user: AuthUser }>;
  createOrder(items: OrderLineInput[], shippingAddress: ShippingAddress): Promise<{ order: Order }>;
  myOrders(): Promise<{ orders: Order[] }>;
  getCart(): Promise<CartDto>;
  addToCart(productId: string, quantity: number, colour?: string, size?: string): Promise<CartDto>;
  setCartQuantity(productId: string, quantity: number): Promise<CartDto>;
  removeFromCart(productId: string): Promise<CartDto>;
  clearCart(): Promise<CartDto>;
  getWishlist(): Promise<WishlistDto>;
  addToWishlist(productId: string): Promise<WishlistDto>;
  removeFromWishlist(productId: string): Promise<WishlistDto>;
  clearWishlist(): Promise<WishlistDto>;
}

const realApi: StoreApi = {
  listProducts: (params: ListParams) => request<ProductList>(`/products${toQuery(params)}`),
  getProduct: (slug: string) => request<{ product: Product }>(`/products/${slug}`),
  listCategories: () => request<{ categories: string[] }>("/products/categories"),
  login: (email: string, password: string) =>
    request<{ token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (email: string, password: string, name: string, marketingOptIn = false) =>
    request<{ token: string; user: AuthUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name, marketingOptIn }),
    }),
  me: () => request<{ user: AuthUser }>("/auth/me"),
  createOrder: (items: OrderLineInput[], shippingAddress: ShippingAddress) =>
    request<{ order: Order }>("/orders", {
      method: "POST",
      body: JSON.stringify({ items, shippingAddress }),
    }),
  myOrders: () => request<{ orders: Order[] }>("/orders/mine"),
  getCart: () => request<CartDto>("/cart"),
  addToCart: (productId: string, quantity: number, colour?: string, size?: string) =>
    request<CartDto>("/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId, quantity, colour, size }),
    }),
  setCartQuantity: (productId: string, quantity: number) =>
    request<CartDto>(`/cart/items/${productId}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
    }),
  removeFromCart: (productId: string) =>
    request<CartDto>(`/cart/items/${productId}`, { method: "DELETE" }),
  clearCart: () => request<CartDto>("/cart", { method: "DELETE" }),
  getWishlist: () => request<WishlistDto>("/wishlist"),
  addToWishlist: (productId: string) =>
    request<WishlistDto>("/wishlist/items", { method: "POST", body: JSON.stringify({ productId }) }),
  removeFromWishlist: (productId: string) =>
    request<WishlistDto>(`/wishlist/items/${productId}`, { method: "DELETE" }),
  clearWishlist: () => request<WishlistDto>("/wishlist", { method: "DELETE" }),
};

/**
 * The static demo build has no server behind it, so it swaps the whole client
 * for an in-browser mock that implements the same interface.
 */
export const api: StoreApi = import.meta.env.VITE_DEMO === "1" ? createMockApi() : realApi;

/** True in the static demo build, where an in-browser mock replaces the API. */
export const IS_DEMO = import.meta.env.VITE_DEMO === "1";

export function formatMoney(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}
