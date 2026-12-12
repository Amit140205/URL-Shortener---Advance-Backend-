import { Redis } from "ioredis";
import { env } from "./env.config.js";
import { logger } from "./logger.config.js";

export const redis = new Redis({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    lazyConnect: true,
    maxRetriesPerRequest: 3,
    commandTimeout: 5000
});

redis.on("connect", () => {
    logger.info("Redis TCP connection established");
});

redis.on("ready", () => {
    logger.info("Redis is ready");
});

redis.on("error", (error) => {
    logger.error(`Redis error: ${error}`);
});

redis.on("close", () => {
    logger.warn("Redis connection closed");
});