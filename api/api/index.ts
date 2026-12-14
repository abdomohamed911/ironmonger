/**
 * Vercel entry point for the Ironmonger API.
 *
 * The API is an Express app built by createApp(). On a serverless host there is
 * no process to keep alive, so the database connection and the app are built
 * once per warm instance and reused for every request that instance serves.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { createApp } from "../src/app";
import { createCache } from "../src/cache";
import { DEFAULT_DATABASE, loadConfig } from "../src/config";
import { connectToDatabase } from "../src/db";

let appPromise: Promise<ReturnType<typeof createApp>> | null = null;

async function buildApp(): Promise<ReturnType<typeof createApp>> {
  const config = loadConfig();
  const cache = createCache(config.redisUrl);
  await connectToDatabase(config.mongoUri, DEFAULT_DATABASE);
  return createApp({
    cache,
    jwtSecret: config.jwtSecret,
    jwtExpiresIn: config.jwtExpiresIn,
    corsOrigin: config.corsOrigin,
    cacheTtlSeconds: config.cacheTtlSeconds,
  });
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (!appPromise) {
    appPromise = buildApp();
  }
  try {
    const app = await appPromise;
    app(req as never, res as never);
  } catch (error) {
    appPromise = null;
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "api_failed_to_start", detail: String(error) }));
  }
}
