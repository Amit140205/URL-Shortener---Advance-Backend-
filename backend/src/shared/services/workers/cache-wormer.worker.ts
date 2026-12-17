import { Worker } from "bullmq";
import { logger } from "../../../config/logger.config.js";
import { redisConnection } from "../../../config/redis.config.js";
import { cacheWormerService } from "../cache/cache-wormer.service.js";

const LIMIT = 10;

export const cacheWormerWorker = new Worker(
    "cacheWormerQueue",
    async (job) => {
        if (job.name === "warm-cache") {
            logger.info({
                event: "CACHE_WORMER_WORKER_JOB_STARTED",
                jobId: job.id
            });

            await cacheWormerService.setHotURLsInCache(LIMIT);

            logger.info({
                event: "CACHE_WORMER_WORKER_JOB_COMPLETED",
                jobId: job.id
            });
        }
    },
    {
        connection: redisConnection
    }
);

cacheWormerWorker.on("failed", (job, error) => {
    if (!job) return;

    logger.error({
        event: "CACHE_WORMER_WORKER_JOB_FAILED",
        jobId: job.id,
        error: error instanceof Error ? error.message : "unknown error"
    });
});

cacheWormerWorker.on("error", (error) => {
    logger.error({
        event: "CACHE_WORMER_WORKER_JOB_ERROR",
        error: error instanceof Error ? error.message : "unknown error"
    });
})