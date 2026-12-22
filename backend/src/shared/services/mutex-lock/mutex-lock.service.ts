import { logger } from "../../../config/logger.config.js";
import { redis } from "../../../config/redis.config.js";
import { MUTEX_LOCK_PREFIX, MUTEX_LOCK_TTL_SECONDS } from "../../constants/mutex-lock.constants.js";
import crypto from "crypto";

export type AcquiredLockResultType = {
    acquired: boolean;
    lockId: string | null;
};

export class MutexLockService {

    private buildLockKey(key: string): string {
        return `${MUTEX_LOCK_PREFIX}:${key}`;
    }

    private readonly RELEASE_LUA_SCRIPT = `
        if redis.call("GET", KEYS[1]) == ARGV[1] then
            return redis.call("DEL", KEYS[1])
        end

        return 0
    `;

    async acquireLock(key: string): Promise<AcquiredLockResultType> {
        // every time when lock is acquired, a random value is stored with it, to verify the lock identity
        const lockKey = this.buildLockKey(key);

        const lockId = crypto.randomUUID();

        try {
            const result = await redis.set(
                lockKey,
                lockId,
                "EX",
                MUTEX_LOCK_TTL_SECONDS,
                "NX"
            );

            if (result !== "OK") {
                return {
                    acquired: false,
                    lockId: null
                };
            }

            return {
                acquired: true,
                lockId
            };
        } catch (error) {
            logger.error({
                event: "MUTEX_LOCK_ACQUIRED_FAILED",
                key: lockKey,
                error: error instanceof Error ? error.message : "unknown error"
            });
            throw error;
        }
    }

    async releaseLock(key: string, lockId: string): Promise<boolean> {
        // in release lock, we can not simply delete the key from redis, it is not production safe

        // suppose, in production we have 2 app instances, app A and app B
        // first app A comes with req1, acquires lock on a particular key but suppose it takes long time to execute
        // in between this, that key gets expired in redis and app B comes with a new req2, acquire the lock on that same key
        // now before req2 finishes, req1 finished and release the lock which is not at all acquired by req1

        // solution: using Lua Script
        // Lua Script allows us to execute multiple database commands as a single, uninterrupted unit
        // - ensures Atomicity

        const lockKey = this.buildLockKey(key);

        try {
            const result = await redis.eval(
                this.RELEASE_LUA_SCRIPT,
                1, // Number of KEYS being passed
                lockKey, // Maps to KEYS[1]
                lockId // Maps to ARGV[1]
            );

            return result === 1;
        } catch (error) {
            logger.error({
                event: "MUTEX_LOCK_RELEASED_FAILED",
                key: lockKey,
                error: error instanceof Error ? error.message : "unknown error"
            });
            throw error;
        }
    }
}

export const mutexLockService = new MutexLockService();