import dotenv from "dotenv";

dotenv.config({
    path: "./.env"
});

import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z.enum([
        "DEVELOPMENT",
        "PRODUCTION",
        "TEST"
    ]),
    PORT: z.coerce.number(),
    FRONTEND_URL: z.url(),
    DB_URL: z.url()
});

const parsedSchema = envSchema.safeParse(process.env);

if (!parsedSchema.success) {
    console.error(`Invalid environment variables: ${z.prettifyError(parsedSchema.error)}`);
    process.exit(1);
}

export const env = parsedSchema.data;