import { createRateLimiter, generateIpKey, generateUserIdKey } from "../services/rate-limit/rate-limit.template.js";
import { createSlidingWindowRateLimiter } from "../services/rate-limit/sliding-window.rate-limit.js";

class RateLimiter {
    // global
    public globalRateLimiter = createRateLimiter({
        windowMs: 15 * 60 * 1000,
        max: 100,
        prefix: "global",
        message: "GLOBAL_RATE_LIMIT_EXCEEDED",
        keyGenerator: generateIpKey
    });

    // register
    public registerRateLimiter = createRateLimiter({
        windowMs: 15 * 60 * 1000,
        max: 5,
        prefix: "register",
        message: "REGISTER_RATE_LIMIT_EXCEEDED",
        keyGenerator: generateIpKey
    });

    // login (fixed window rate limiting)
    public loginRateLimiter = createRateLimiter({
        windowMs: 15 * 60 * 1000,
        max: 5,
        prefix: "login:fixed",
        message: "LOGIN_RATE_LIMIT_EXCEEDED",
        keyGenerator: generateIpKey
    });

    // login (sliding window rate limiting based on IP Address)
    public loginSlidingWindowRateLimiter = createSlidingWindowRateLimiter({
        windowMs: 15 * 60 * 1000,
        max: 5,
        prefix: "login:sliding",
        message: "LOGIN_RATE_LIMIT_EXCEEDED",
        keyGenerator: generateIpKey
    });

    // refresh token
    public refreshTokenRateLimiter = createRateLimiter({
        windowMs: 15 * 60 * 1000,
        max: 3,
        prefix: "refreshToken",
        message: "REFRESH_TOKEN_RATE_LIMIT_EXCEEDED",
        keyGenerator: generateIpKey
    });

    // create or update short URL
    public shortURLUserIdRateLimiter = createRateLimiter({
        windowMs: 15 * 60 * 1000,
        max: 10,
        prefix: "shortURL:userId",
        message: "SHORT_URL_RATE_LIMIT_EXCEEDED",
        keyGenerator: generateUserIdKey
    });

    public shortURLIpRateLimiter = createRateLimiter({
        windowMs: 15 * 60 * 1000,
        max: 10,
        prefix: "shortURL:ip",
        message: "SHORT_URL_RATE_LIMIT_EXCEEDED",
        keyGenerator: generateIpKey
    });
}

export const rateLimiter = new RateLimiter();