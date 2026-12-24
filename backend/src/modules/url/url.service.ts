import { Prisma } from "../../../generated/prisma/index.js";
import { logger } from "../../config/logger.config.js";
import { MUTEX_LOCK_TTL_SECONDS } from "../../shared/constants/mutex-lock.constants.js";
import { AppError } from "../../shared/errors/AppError.js";
import { BloomFilterService } from "../../shared/services/bloom-filter/bloom-filter.service.js";
import { deleteKey, getKey, getURLCacheKey, setKey } from "../../shared/services/cache/cache.service.js";
import { MutexLockService } from "../../shared/services/mutex-lock/mutex-lock.service.js";
import { JWTPayload } from "../../shared/types/types.js";
import { IAuthRepository } from "../auth/auth.interface.js";
import { createShortCode, parseURL } from "./url.helper.js";
import { IURLRepository } from "./url.interface.js";
import { CreateShortURLDTO, GetShortURLsByUserIdDTO } from "./url.schema.js";
import { ShortURLCachePayload, URLResponseType } from "./url.type.js";

const MAX_RETRIES = 5;

export class URLService {
    constructor(
        private urlRepo: IURLRepository,
        private authRepo: IAuthRepository,
        private bloomFilterService: BloomFilterService,
        private mutexLockService: MutexLockService
    ) { }

    async createShortURL(user: JWTPayload, data: CreateShortURLDTO): Promise<{
        shortURL: URLResponseType;
    }> {
        // works but better production grade approach (here we are using 2 db queries,
        // can be done using a single db query, as ShortURL table already has unique constraint on shortCode)

        //     let shortCode: string = "";
        //     let isUnique: boolean = false;

        //     for (let i = 0; i < MAX_RETRIES; i++) {
        //         shortCode = createShortCode();
        //         const existingShortURL = await this.urlRepo.findByShortCode(shortCode);

        //         if (!existingShortURL) {
        //             isUnique = true;
        //             break;
        //         }
        //     }

        //     if (!isUnique) {
        //         throw new AppError(409, "Unable to create short URL");
        //     }

        //     const result = await this.urlRepo.createShortURL({
        //         userId,
        //         originalURL: data.originalURL,
        //         shortCode
        //     });

        //     return result;

        const { userId, sessionId } = user;
        const existingUser = await this.authRepo.findUserByUserIdAndSessionId(userId, sessionId);

        if (!existingUser) {
            throw new AppError(401, "Invalid or expired session");
        }

        const normalizedURL = parseURL(data.originalURL);

        for (let i = 0; i < MAX_RETRIES; i++) {
            const shortCode = createShortCode();

            try {
                // first add in bloom filter
                // second add in db

                // this ordering is safe because, if any error occurs while adding to bloom filter, it throws an error 
                // and db never saves that shortCode, but alternate ordering scenario can create inconsistent state problem
                // where shortCode present in db but not present in bloom filter

                // add shortCode to bloom filter
                await this.bloomFilterService.addToBloomFilter(shortCode);

                const result = await this.urlRepo.createShortURL({
                    userId: userId,
                    originalURL: normalizedURL,
                    shortCode
                });

                return {
                    shortURL: result
                };
            } catch (error) {
                if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
                    continue;
                }

                throw error;
            }
        }

        throw new AppError(409, "Unable to create short url. Please try again");
    }

    async getOriginalURLFromShortCode(shortCode: string): Promise<{
        shortURLId: string;
        originalURL: string;
    }> {
        // first check whether present in bloom filter or not
        const maybeExist = await this.bloomFilterService.maybeExistInBloomFilter(shortCode);

        if (!maybeExist) {
            logger.info({
                event: "BLOOM_FILTER_NEGETIVE",
                shortCode
            });

            throw new AppError(404, "Short url not found");
        }

        logger.info({
            event: "BLOOM_FILTER_POSITIVE",
            shortCode
        });

        // after bloom-filter check then implement cache-aside pattern

        const cacheKey = getURLCacheKey(shortCode);

        let raw: string | null = null;

        try {
            raw = await getKey(cacheKey);
        } catch (error) {
            logger.error(`Failed to GET cache: ${error}`);
        }

        if (raw) {
            logger.info({
                event: "CACHE_HIT",
                cacheKey
            });
            const existingCacheValue = JSON.parse(raw) as ShortURLCachePayload;

            return {
                shortURLId: existingCacheValue.shortURLId,
                originalURL: existingCacheValue.originalURL
            };
        }

        logger.info({
            event: "CACHE_MISS",
            cacheKey
        });

        // acquire distributed lock
        const lock = await this.mutexLockService.acquireLock(shortCode);

        if (!lock.acquired) {
            logger.info({
                event: "CACHE_REBUILD_IN_PROGRESS",
                shortCode
            });

            // wait for 10 secs
            await new Promise((resolve) => setTimeout(resolve, MUTEX_LOCK_TTL_SECONDS * 1000));

            // check again in redis
            let cachedAgain: string | null = null;

            try {
                cachedAgain = await getKey(cacheKey);
            } catch (error) {
                logger.error(`Failed to GET cache: ${error}`);
            }

            if (cachedAgain) {
                logger.info({
                    event: "CACHE_HIT_AFTER_WAIT",
                    shortCode
                });

                const { shortURLId, originalURL } = JSON.parse(cachedAgain) as ShortURLCachePayload;

                return {
                    shortURLId,
                    originalURL
                };
            }

            logger.warn({
                event: "CACHE_REBUILD_TIMEOUT",
                shortCode
            });

            throw new AppError(503, "Please retry shortly");
        }

        logger.info({
            event: "MUTEX_LOCK_ACQUIRED",
            shortCode
        });
        // read from postgreSql and release distributed lock 
        try {
            const shortURL = await this.urlRepo.findByShortCode(shortCode);

            if (!shortURL) {
                logger.warn({
                    event: "BLOOM_FILTER_FALSE_POSITIVE",
                    shortCode
                });

                throw new AppError(404, "Short URL not found");
            }

            try {
                const cacheValue: ShortURLCachePayload = {
                    shortURLId: shortURL.id,
                    originalURL: shortURL.originalURL
                };

                await setKey(cacheKey, JSON.stringify(cacheValue), 300); // ttl = 5 mins
            } catch (error) {
                logger.error(`Failed to SET cache: ${error}`);
            }

            return {
                shortURLId: shortURL.id,
                originalURL: shortURL.originalURL
            };
        } finally {
            // release lock
            await this.mutexLockService.releaseLock(shortCode, lock.lockId as string);

            logger.info({
                event: "MUTEX_LOCK_RELEASED",
                shortCode
            });
        }
    }

    async updateShortURL(user: JWTPayload, oldShortCode: string): Promise<{
        shortCode: string;
    }> {
        const { userId, sessionId } = user;

        const existingUser = await this.authRepo.findUserByUserIdAndSessionId(userId, sessionId);

        if (!existingUser) {
            throw new AppError(401, "Invalid or expired session");
        }

        for (let i = 0; i < MAX_RETRIES; i++) {
            const newShortCode = createShortCode();

            try {
                const result = await this.urlRepo.updateShortURL({
                    userId,
                    oldShortCode,
                    newShortCode
                });

                if (!result) {
                    throw new AppError(404, "Short URL not found or user not authorized");
                }

                // invalidate the old cache
                try {
                    const cacheKey = getURLCacheKey(oldShortCode);
                    await deleteKey(cacheKey);
                } catch (error) {
                    logger.error(`Failed to INVALIDATE cache: ${error}`);
                }

                return {
                    shortCode: newShortCode
                };
            } catch (error) {
                if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
                    continue;
                }

                throw error;
            }
        }
        throw new AppError(409, "Unable to update short code. Please try again");
    }

    async getShortURLsByUserId(userId: string, filters: GetShortURLsByUserIdDTO) {
        const result = await this.urlRepo.findShortURLsByUserId(userId, filters);
        return result;
    }
}