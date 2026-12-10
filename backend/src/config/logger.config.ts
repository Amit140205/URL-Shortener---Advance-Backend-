import pino from "pino";
import { env } from "./env.config.js";

export const logger = pino({
    transport: env.NODE_ENV === "DEVELOPMENT" ? {
        target: "pino-pretty"
    } : undefined
});