import { env } from "../../config/env.config.js";
import { customAlphabet } from "nanoid";
import { AppError } from "../../shared/errors/AppError.js";
// import crypto from "crypto";
// import { nanoid } from "nanoid";

// Math.random() is not designed for security-sensitive randomness.

// crypto.randomInt() uses a cryptographically secure pseudorandom
// number generator (CSPRNG), making its output much
// harder to predict. (Each byte can have a value between: 0 - 255 )

const characters = env.SHORT_CODE_CHARACTERS;
const length = env.SHORT_CODE_LENGTH || 8;

let allowedProtocols = new Set(
    env.NODE_ENV === "development" ? ["https:", "http:"] : ["https:"]
);

// using nanoid
const createId = customAlphabet(
    characters,
    length
);

export const createShortCode = (): string => {
    // custom short code generator
    // let shortCode = "";

    // for (let i = 0; i < length; i++) {
    //     const randomIndex = crypto.randomInt(characters.length);

    //     shortCode += characters[randomIndex];
    // }

    // return shortCode;

    // using nanoid
    // return nanoid(length);

    // or better version
    return createId();
};

export const parseURL = (originalURL: string): string => {
    let parsedURL: URL;

    try {
        parsedURL = new URL(originalURL);
    } catch (error) {
        throw new AppError(400, "Invalid URL");
    }

    if (!allowedProtocols.has(parsedURL.protocol)) {
        throw new AppError(400, "Invalid URL");
    }

    if (env.NODE_ENV === "production" && parsedURL.hostname === "localhost") {
        throw new AppError(400, "Invalid URL");
    }

    return parsedURL.href;
};