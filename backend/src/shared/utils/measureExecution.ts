import { performance } from "node:perf_hooks";
import { logger } from "../../config/logger.config.js";

export const measureExecution = async<T>(
    event: string,
    query: () => Promise<T>
): Promise<T> => {
    const start = performance.now();

    try {
        const result = await query();

        const duration = performance.now() - start;

        logger.info({
            event,
            duration: `${Number(duration.toFixed(2))}ms`
        });

        return result;
    } catch (error) {
        const duration = performance.now() - start;

        logger.error({
            event,
            duration: `${Number(duration.toFixed(2))}ms`,
            error: error instanceof Error ? error.message : "unknown error"
        });

        throw error;
    }
};