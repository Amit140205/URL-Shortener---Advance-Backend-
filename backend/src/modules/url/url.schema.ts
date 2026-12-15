import { z } from "zod";
import { env } from "../../config/env.config.js";

export const createShortURLSchema = z.object({
    originalURL: z.string()
        .trim()
        .min(1, "URL is required")
        .refine((url) => /^https?:\/\//i.test(url), {
            // URL must start with http:// or https://
            message: "Invalid URL",
        })
        .pipe(
            z.url({ error: "Invalid URL" })
        )
}).strict();

export const shortCodeParamsSchema = z.object({
    shortCode: z.string()
        .regex(/^[a-zA-Z0-9]+$/)
        .length(env.SHORT_CODE_LENGTH)
});

export type CreateShortURLDTO = z.infer<typeof createShortURLSchema>;