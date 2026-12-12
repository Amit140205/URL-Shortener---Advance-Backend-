import { env } from "../../config/env.config.js";
import crypto from "crypto";

// Math.random() is not designed for security-sensitive randomness.

// crypto.randomInt() uses a cryptographically secure pseudorandom 
// number generator (CSPRNG), making its output much 
// harder to predict. (Each byte can have a value between: 0 - 255 )

const characters = env.SHORT_CODE_CHARACTERS;
const length = env.SHORT_CODE_LENGTH;

export const createShortCode = (): string => {
    let shortCode = "";

    for (let i = 0; i < length; i++) {
        const randomIndex = crypto.randomInt(characters.length);

        shortCode += characters[randomIndex];
    }

    return shortCode;
};