// worker initialization
import "./shared/services/workers/analytics.worker.js";
import "./shared/services/workers/cache-wormer.worker.js";

import { logger } from "./config/logger.config.js";
import { cacheWormerQueue } from "./shared/services/queues/cache-wormer.queue.js";

logger.info("Workers started");

// cache-wormer queue setup
try {
    await cacheWormerQueue.upsertJobScheduler(
        "cache-wormer", // scheduler ID
        {
            every: 15 * 60 * 1000 // every 15 mins
        },
        {
            name: "warm-cache" // job name
        }
    );
} catch (error) {
    logger.error({
        event: "CACHE_WORMER_QUEUE_SETUP_ERROR",
        error: error instanceof Error ? error.message : "unknown error"
    });
}
