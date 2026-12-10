import { createApp } from "./app";
import { createCache } from "./cache";
import { DEFAULT_DATABASE, loadConfig } from "./config";
import { connectToDatabase, disconnectFromDatabase } from "./db";
import { Product } from "./models/Product";
import { seedDesignedCatalogue } from "./scripts/seedDesigned";

async function main(): Promise<void> {
  const config = loadConfig();
  const cache = createCache(config.redisUrl);
  await connectToDatabase(config.mongoUri, DEFAULT_DATABASE);

  // The designed catalogue is upserted on every boot, so a copy change or a new
  // tag in designed.json reaches a database that is already seeded.
  const seeded = await seedDesignedCatalogue();
  console.log(`[api] catalogue ready: ${seeded.total} products (${seeded.inserted} inserted, ${seeded.updated} updated)`);

  const app = createApp({
    cache,
    jwtSecret: config.jwtSecret,
    jwtExpiresIn: config.jwtExpiresIn,
    corsOrigin: config.corsOrigin,
    cacheTtlSeconds: config.cacheTtlSeconds,
  });

  const server = app.listen(config.port, () => {
    console.log(`[api] listening on port ${config.port} (cache: ${cache.kind})`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`[api] ${signal} received, shutting down`);
    server.close();
    await cache.close();
    await disconnectFromDatabase();
    process.exit(0);
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

main().catch((error: unknown) => {
  console.error("[api] failed to start:", error);
  process.exit(1);
});
