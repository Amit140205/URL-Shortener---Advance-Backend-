import { z } from "zod";
import { env } from "../../config/env.config.js";

export const createShortURLSchema = z.object({
    originalURL: z.url("Invalid url")
}).strict();

export const shortCodeParamsSchema = z.object({
    shortCode: z.string()
        .regex(/^[a-zA-Z0-9]+$/)
        .length(env.SHORT_CODE_LENGTH)
});

export type CreateShortURLDTO = z.infer<typeof createShortURLSchema>;