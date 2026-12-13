import { Queue } from "bullmq";
import { redisConnection } from "../../../config/redis.config.js";

export const deadLetterQueue = new Queue("deadLetterQueue", {
    connection: redisConnection
});