import { app } from "./app.js";
import { env } from "./config/env.config.js";
import { logger } from "./config/logger.config.js";

const PORT = env.PORT;

const server = app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});

// graceful shutdown
let isShutdown: boolean = false;

const gracefulShutdown = async (signal: string) => {
    if (isShutdown) return;

    isShutdown = true;

    logger.info(`${signal} received. Shutting down gracefully`);

    server.close(async () => {
        try {
            await Promise.all([]);

            logger.info("Database disconnected");
            logger.info("Redis disconnected");

            process.exit(0);
        } catch (error) {
            logger.error(error);
            process.exit(1);
        }
    })
}

// SIGINT
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
// SIGTERM
process.on("SIGKILL", () => gracefulShutdown("SIGTERM"));

// uncaught exception
process.on("uncaughtException", (error) => {
    logger.error(error);
    process.exit(1);
});

// unhandled rejection
process.on("unhandledRejection", (error) => {
    logger.error(error);
    process.exit(1);
});