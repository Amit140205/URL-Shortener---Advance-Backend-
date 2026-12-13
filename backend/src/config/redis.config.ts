import { Redis } from "ioredis";
import { env } from "./env.config.js";
import { logger } from "./logger.config.js";

// One Redis Server: Single shared Redis memory space, but opens two separate TCP connections to prevent slowdowns.
// • Connection 1 (cacheRedis): One fast, non-blocking socket shared by API routes for quick cache and rate-limit checks.
// • Connection 2 (bullmqConnection): Separate sockets created by BullMQ, for queues to push jobs, and dedicated 
// blocking ones for workers to wait for jobs.

export const redisConnection = {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT
};

export const redis = new Redis({
    ...redisConnection,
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