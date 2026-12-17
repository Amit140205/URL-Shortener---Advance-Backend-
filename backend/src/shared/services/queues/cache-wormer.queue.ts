import { Queue } from "bullmq";
import { redisConnection } from "../../../config/redis.config.js";

export const cacheWormerQueue = new Queue("cacheWormerQueue", {
    connection: redisConnection
});