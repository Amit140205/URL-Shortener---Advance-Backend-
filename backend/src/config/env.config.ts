import dotenv from "dotenv";

dotenv.config({
    path: "./.env"
});

import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z.enum([
        "development",
        "production",
        "test"
    ]),
    PORT: z.coerce.number(),
    FRONTEND_URL: z.url(),
    DB_URL: z.url(),
    SALT_ROUNDS: z.coerce.number(),
    ACCESS_TOKEN_SECRET: z.string(),
    ACCESS_TOKEN_EXPIRES_IN: z.string(),
    REFRESH_TOKEN_SECRET: z.string(),
    REFRESH_TOKEN_EXPIRES_IN: z.string(),
    SHORT_CODE_CHARACTERS: z.string(),
    SHORT_CODE_LENGTH: z.coerce.number(),
    REDIS_HOST: z.string(),
    REDIS_PORT: z.coerce.number()
});

const parsedSchema = envSchema.safeParse(process.env);

if (!parsedSchema.success) {
    console.error(`Invalid environment variables: ${z.prettifyError(parsedSchema.error)}`);
    process.exit(1);
}

export const env = parsedSchema.data;