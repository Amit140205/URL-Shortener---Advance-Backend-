import { NextFunction, Request, Response } from "express";
import { logger } from "../../config/logger.config.js";

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
    // const start = Date.now();
    // for more accurate precision
    const start = process.hrtime.bigint(); // in nanoseconds

    res.on("finish", () => {
        // calculate the duration then converts it back to miliseconds (divide by 10^6)
        const duration = Number(process.hrtime.bigint() - start) / 1000000; 
        logger.info({
            event: "HTTP_REQUEST",
            method: req.method,
            path: req.originalUrl,
            statusCode: res.statusCode,
            duration: `${Number(duration.toFixed(2))}ms`,
            ip: req.ip
        });
    });

    next();
};