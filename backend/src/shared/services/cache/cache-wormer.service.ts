import { logger } from "../../../config/logger.config.js";
import { redis } from "../../../config/redis.config.js";
import { urlRepository } from "../../../modules/url/url.container.js";
import { IURLRepository } from "../../../modules/url/url.interface.js";
import { ShortURLCachePayload } from "../../../modules/url/url.type.js";
import { getURLCacheKey } from "./cache.service.js";

class CacheWormerService {
    constructor(private urlRepo: IURLRepository) { }

    async setHotURLsInCache(limit: number = 100) {
        logger.info({
            event: "CACHE_WARMING_STARTED",
            limit
        });

        const hotURLs = await this.urlRepo.getTopURLs(limit);

        if (hotURLs.length === 0) {
            logger.info({
                event: "CACHE_WORMING_COMPLETED",
                keys: 0
            });

            return;
        }

        const ttl = 60 * 60; // 1 hour

        // await Promise.all(
        //     hotURLs.map((url) => {
        //         const cacheKey = getURLCacheKey(url.shortCode);

        //         const cacheValue: ShortURLCachePayload = {
        //             shortURLId: url.id,
        //             originalURL: url.originalURL
        //         };

        //         return setKey(cacheKey, JSON.stringify(cacheValue), ttl);
        //     })
        // );

        // better production grade approach => batch all cache set operations in single network round trip
        const pipeline = redis.pipeline();

        for (const url of hotURLs) {
            pipeline.set(
                getURLCacheKey(url.shortCode),
                JSON.stringify({
                    shortURLId: url.id,
                    originalURL: url.originalURL
                } as ShortURLCachePayload),
                "EX",
                ttl
            );
        }

        try {
            const results = await pipeline.exec();

            const hasErrors = results?.some(([error]) => error !== null);

            if (hasErrors) {
                throw new Error("One or more Redis pipeline commands failed");
            }
        } catch (error) {
            logger.error({
                event: "CACHE_WORMING_ERROR",
                operation: "redisPipeline",
                error: error instanceof Error ? error.message : "unknown error"
            });
        }

        logger.info({
            event: "CACHE_WORMING_COMPLETED",
            keys: hotURLs.length,
            ttl: `${ttl}secs`
        });
    }
}

export const cacheWormerService = new CacheWormerService(urlRepository);