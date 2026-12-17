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
    return await redis.get(key);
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