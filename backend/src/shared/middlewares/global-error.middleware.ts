import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import { logger } from "../../config/logger.config.js";
import { env } from "../../config/env.config.js";

export const globalErrorHandler = (err: Error & Partial<AppError>, _req: Request, res: Response, _next: NextFunction) => {
    const message = err.message;
    const statusCode = err.statusCode || 500;
    const status = err.status || "error";
    const isOperational = err.isOperational;
    const stack = err.stack;

    logger.error({
        statusCode,
        status,
        message,
        stack
    });

    if (env.NODE_ENV === "development") {
        return res.status(statusCode).json({
            success: false,
            status,
            message,
            stack,
            err
        });
    }

    if (isOperational) {
        return res.status(statusCode).json({
            success: false,
            status,
            message,
        });
    }

    return res.status(500).json({
        success: false,
        status: "error",
        message: "something went wrong"
    });
};