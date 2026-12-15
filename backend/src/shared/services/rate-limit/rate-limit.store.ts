import RedisStore, { RedisReply } from "rate-limit-redis";
import { redis } from "../../../config/redis.config.js";

export const createRedisStore = (prefix: string) => {
    const redisStore = new RedisStore({
        prefix: `rl:${prefix}`,
        sendCommand: (command: string, ...args: string[]) => {
            return redis.call(command, ...args) as Promise<RedisReply>;
        }
    });

    return redisStore;
};