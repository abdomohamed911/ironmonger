import "dotenv/config";

export interface AppConfig {
  nodeEnv: string;
  port: number;
  mongoUri: string;
  redisUrl: string | undefined;
  jwtSecret: string;
  jwtExpiresIn: string;
  cacheTtlSeconds: number;
  corsOrigin: string;
}


/** The database the API keeps its collections in. */
export const DEFAULT_DATABASE = "ironmonger";

/**
 * Mongo connection string. A full MONGO_URI wins; otherwise the pieces are
 * composed from MONGO_USER, MONGO_PASSWORD and MONGO_HOST, so a host that
 * stores secrets one field at a time never needs the assembled string.
 */
function resolveMongoUri(env: NodeJS.ProcessEnv): string {
  const direct = env.MONGO_URI?.trim();
  if (direct) return direct;
  const user = env.MONGO_USER?.trim();
  const password = env.MONGO_PASSWORD;
  const host = env.MONGO_HOST?.trim();
  if (user && password && host) {
    const auth = `${encodeURIComponent(user)}:${encodeURIComponent(password)}`;
    // The database name has to be in the string: without it the driver connects
    // to "test", which the application user has no rights on.
    const database = env.MONGO_DB?.trim() || DEFAULT_DATABASE;
    const suffix = host.includes("mongodb.net") && !host.includes("?")
      ? `/${database}?retryWrites=true&w=majority`
      : "";
    return `mongodb+srv://${auth}@${host}${suffix}`;
  }
  return "mongodb://localhost:27017/storefront";
}

/**
 * Reads configuration from the environment and fails fast on anything the API
 * cannot run without. A missing JWT secret is a startup error, not a 500 later.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const jwtSecret = env.JWT_SECRET?.trim();
  if (!jwtSecret || jwtSecret.length < 16) {
    throw new Error("JWT_SECRET must be set to at least 16 characters");
  }
  const port = Number(env.PORT ?? 4000);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`PORT is not a valid port number: ${env.PORT}`);
  }
  return {
    nodeEnv: env.NODE_ENV ?? "development",
    port,
    mongoUri: resolveMongoUri(env),
    redisUrl: env.REDIS_URL?.trim() || undefined,
    jwtSecret,
    jwtExpiresIn: env.JWT_EXPIRES_IN?.trim() || "1h",
    cacheTtlSeconds: Number(env.CACHE_TTL_SECONDS ?? 60),
    corsOrigin: env.CORS_ORIGIN?.trim() || "*",
  };
}
