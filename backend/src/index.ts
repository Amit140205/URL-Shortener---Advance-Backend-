import { app } from "./app.js";
import { env } from "./config/env.config.js";
import { logger } from "./config/logger.config.js";
import prisma from "./config/prisma.config.js";
import { redis } from "./config/redis.config.js";
import { bloomFilterService } from "./shared/services/bloom-filter/bloom-filter.service.js";

const PORT = env.PORT;

let server: ReturnType<typeof app.listen>;

const startServer = async () => {
    try {
        await redis.ping();

        // initialize bloom filter
        await bloomFilterService.initializeBloomFilter();

        server = app.listen(PORT, () => {
            logger.info(`Server running on port ${PORT}`);
        });
    } catch (error) {
        logger.error(error);

        await Promise.allSettled([
            prisma.$disconnect(),
            redis.quit()
        ]);

        process.exit(1);
    }
};

startServer();

// graceful shutdown
let isShutdown: boolean = false;

const gracefulShutdown = async (signal: string) => {
    if (isShutdown) return;

    isShutdown = true;

    logger.info(`${signal} received. Shutting down gracefully`);

    server.close(async () => {
        try {
            await Promise.allSettled([
                prisma.$disconnect(),
                redis.quit()
            ]);

            logger.info("Database disconnected");
            logger.info("Redis disconnected");

            process.exit(0);
        } catch (error) {
            logger.error(error);
            process.exit(1);
        }
    });
};

// SIGINT
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
// SIGTERM
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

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