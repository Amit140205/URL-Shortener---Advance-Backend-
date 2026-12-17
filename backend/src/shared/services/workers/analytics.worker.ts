import { Worker } from "bullmq";
import { logger } from "../../../config/logger.config.js";
import { deadLetterQueue } from "../queues/deadLetter.queue.js";
import { redisConnection } from "../../../config/redis.config.js";
import { analyticsService } from "../../../modules/analytics/analytics.container.js";

export const analyticsWorker = new Worker(
    "analyticsQueue",
    async (job) => {
        if (job.name === "record-analytics") {
            // logger.info({
            //     jobId: job.id,
            //     jobName: job.name,
            //     jobData: job.data
            // });

            await analyticsService.recordClick(job.data);
            
            return;
        }
    },
    {
        connection: redisConnection,
        concurrency: 5, // 5 jobs can be processed in parallel by this worker
        limiter: {
            // Limiter = 10 jobs per 1 second
            max: 10,
            duration: 1000 // 1 sec
        }
    }
);

// bullmq retries automatically, after every failure
// as we try to insert failed record analytics to dead letter queue after 3 failed attempts, 
// that's why this extra stuff 

// after 3 failed attempts, add that job to dead letter queue
analyticsWorker.on("failed", async (job, error) => {
    if (!job) return;

    const maxAttempts = job.opts.attempts || 1;

    logger.error(`Job ${job.id} failed. Attempt ${job.attemptsMade}/${maxAttempts}`);

    if (job.attemptsMade >= maxAttempts) {
        try {
            await deadLetterQueue.add(
                "failed-record-analytics",
                {
                    jobId: job.id,
                    jobName: job.name,
                    jobData: job.data,
                    error: error.message
                },
                {
                    jobId: `dlq-${job.id}`
                }
            );

            logger.info(`Job ${job.id} moved to DLQ`);
        } catch (dlqError) {
            logger.error(
                `Failed to move job ${job.id} to DLQ: ${dlqError}`
            );
        }
    }
});

analyticsWorker.on("error", (error) => {
    logger.error(`Analytics worker error: ${error}`);
});