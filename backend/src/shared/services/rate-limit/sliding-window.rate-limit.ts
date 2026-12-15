// Sliding Window Rate Limiter

import { NextFunction, Request, Response } from "express";
import { redis } from "../../../config/redis.config.js";
import { sendResponse } from "../../utils/sendResponse.js";
import crypto from "crypto";
import { RateLimiterConfig } from "./rate-limit.template.js";

// Algo: (with respect to ipAddress)
// Redis Sorted Set (ZSET)-based sliding window rate limiter

// get the current timestamp
// remove timestamps older than the window
// count remaining timestamps
// if count >= limit => reject
// otherwise insert current timestamp
// set expiry on that timestamp

export const createSlidingWindowRateLimiter = (data: RateLimiterConfig) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        const { windowMs, max, prefix, message, keyGenerator } = data;
        try {
            const identifier = keyGenerator(req);

            const key = `rl:${prefix}:${identifier}`;

            const now = Date.now();

            const windowStart = now - windowMs;

            // Remove all requests that happened before or at the beginning of the current sliding window
            await redis.zremrangebyscore(key, 0, windowStart);

            // count requests
            const requestCounts = await redis.zcard(key);

            if (requestCounts >= max) {
                return sendResponse(res, 429, {
                    success: false,
                    message
                });
            }

            // store current request
            await redis.zadd(key, now, `${now}:${crypto.randomUUID()}`);

            // set expiry
            await redis.pexpire(key, windowMs);
            // "pexpire" expects expiry in miliseconds but "expire" expects in seconds

            return next();
        } catch (error) {
            return next(error);
        }
    };

};