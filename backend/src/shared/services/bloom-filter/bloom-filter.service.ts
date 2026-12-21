import { logger } from "../../../config/logger.config.js";
import { redis } from "../../../config/redis.config.js";
import { BLOOM_CAPCITY, BLOOM_ERROR_RATE, SHORT_URLS_BLOOM_FILTER_KEY } from "../../constants/bloom-filter.constants.js";

export class BloomFilterService {
    async initializeBloomFilter(): Promise<void> {
        try {
            const existingBloomFilter = await redis.exists(SHORT_URLS_BLOOM_FILTER_KEY);

            if (existingBloomFilter === 1) {
                logger.info({
                    event: "BLOOM_FILTER_ALREADY_EXISTS",
                    key: SHORT_URLS_BLOOM_FILTER_KEY
                });

                return;
            }

            await redis.call(
                "BF.RESERVE",
                SHORT_URLS_BLOOM_FILTER_KEY,
                BLOOM_ERROR_RATE,
                BLOOM_CAPCITY
            );

            logger.info({
                event: "BLOOM_FILTER_CREATED",
                key: SHORT_URLS_BLOOM_FILTER_KEY,
                errorRate: BLOOM_ERROR_RATE,
                capacity: BLOOM_CAPCITY
            });
        } catch (error) {
            logger.error({
                event: "BLOOM_FILTER_INITIALIZATION_ERROR",
                error: error instanceof Error ? error.message : "unknown error"
            });

            throw error;
        }
    }

    async addToBloomFilter(shortCode: string): Promise<void> {
        try {
            await redis.call(
                "BF.ADD",
                SHORT_URLS_BLOOM_FILTER_KEY,
                shortCode
            );

            logger.debug({
                event: "BLOOM_FILTER",
                operation: "addToBloomFilter",
                shortCode
            });
        } catch (error) {
            logger.error({
                event: "BLOOM_FILTER_ERROR",
                operation: "addToBloomFilter",
                error: error instanceof Error ? error.message : "unknown error"
            });

            throw error;
        }
    }

    async maybeExistInBloomFilter(shortCode: string): Promise<boolean> {
        try {
            const result = await redis.call(
                "BF.EXISTS",
                SHORT_URLS_BLOOM_FILTER_KEY,
                shortCode
            );

            return Number(result) === 1;
        } catch (error) {
            logger.error({
                event: "BLOOM_FILTER_ERROR",
                operation: "maybeExistInBloomFilter",
                error: error instanceof Error ? error.message : "unknown error"
            });

            throw error;
        }
    }
}

export const bloomFilterService = new BloomFilterService();

