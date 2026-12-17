import { performance } from "node:perf_hooks";
import { logger } from "../../config/logger.config.js";

export const measureQuery = async<T>(
    operation: string,
    query: () => Promise<T>,
): Promise<T> => {
    const start = performance.now();

    try {
        const result = await query();

        const duration = performance.now() - start;

        logger.info({
            event: "DB_QUERY",
            operation,
            pid: process.pid,
            duration: `${Number(duration.toFixed(2))}ms`
        });

        return result;
    } catch (error) {
        const duration = performance.now() - start;

        logger.error({
            event: "DB_QUERY_ERROR",
            operation,
            duration: `${Number(duration.toFixed(2))}ms`,
            error: error instanceof Error ? error.message : "Unknown error"
        });

        throw error;
    }
};