import { logger } from "../../../config/logger.config.js";
import { redis } from "../../../config/redis.config.js";

export const setKey = async (key: string, value: string, ttl: number): Promise<void> => {
    await redis.set(
        key,
        value,
        "EX",
        ttl
    );

    logger.debug({
        event: "CACHE_SET",
        key,
        ttl
    });
};

export const getKey = async (key: string): Promise<string | null> => {
    // fixed ttl
    // return await redis.get(key);

    // implementing sliding TTL strategy
    // If a cache key is repeatedly used, reset its expiry time to 600s (10 mins)

    const results = await redis.multi()
        .get(key)
        .expire(key, 600)
        .exec();

    if (!results) {
        return null;
    }

    const [error, value] = results[0];

    if (error) return null;

    return value as string | null;

    // multi(): Starts a transaction queue locally; commands aren't sent to Redis yet
    // exec(): Sends all queued commands in 1 round-trip, runs them atomically,
    //         and returns an array of [error, result] tuples for each command
};

export const deleteKey = async (key: string): Promise<void> => {
    await redis.del(key);

    logger.debug({
        event: "CACHE_INVALIDATED",
        key
    });
};

export const getURLCacheKey = (shortCode: string): string => {
    return `shortCode:${shortCode}`;
};