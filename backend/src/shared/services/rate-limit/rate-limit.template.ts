import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse.js";
import { createRedisStore } from "./rate-limit.store.js";
import { logger } from "../../../config/logger.config.js";

export type RateLimiterConfig = {
    windowMs: number;
    max: number;
    prefix: string;
    message: string;
    keyGenerator: (req: Request) => string;
};

// fixed window rate limiting based ip address or userId (if available)

export const createRateLimiter = (data: RateLimiterConfig) => {
    const { windowMs, max, prefix, message, keyGenerator } = data;

    const rateLimiter = rateLimit({
        windowMs,
        max,

        legacyHeaders: false,
        standardHeaders: true,

        store: createRedisStore(prefix),

        keyGenerator,

        handler: (req: Request, res: Response) => {
            logger.warn({
                event: "RATE_LIMIT_EXCEEDED",
                ip: req.ip as string,
                path: req.originalUrl
            });
            sendResponse(res, 429, {
                success: false,
                message
            });
        }
    });

    return rateLimiter;
};

export const generateIpKey = (req: Request): string => {
    return ipKeyGenerator(req.ip as string);
};

export const generateUserIdKey = (req: Request): string => {
    return req.user?.userId as string || generateIpKey(req);
};