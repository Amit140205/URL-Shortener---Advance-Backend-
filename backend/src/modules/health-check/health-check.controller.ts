import { Request, Response } from "express";
import { catchAsync } from "../../shared/utils/catchAsync.js";
import { sendResponse } from "../../shared/utils/sendResponse.js";
import prisma from "../../config/prisma.config.js";
import { AppError } from "../../shared/errors/AppError.js";
import { redis } from "../../config/redis.config.js";

export class HealthCheckController {
    live = catchAsync(async (_req: Request, res: Response) => {
        sendResponse(res, 200, {
            success: true,
            message: "Alive",
            data: {
                uptime: `${Math.floor(process.uptime())}secs`,
                timestamp: new Date(Date.now())
            }
        });
    });

    ready = catchAsync(async (_req: Request, res: Response) => {
        try {
            await prisma.$queryRaw`SELECT 1`;

            await redis.ping();

            sendResponse(res, 200, {
                success: true,
                message: "Ready",
                data: {
                    uptime: `${Math.floor(process.uptime())}secs`,
                    timestamp: new Date(Date.now())
                }
            });
        } catch (error) {
            throw new AppError(503, "Not ready");
        }
    });

    health = catchAsync(async (_req: Request, res: Response) => {
        try {
            await prisma.$queryRaw`SELECT 1`;

            await redis.ping();

            sendResponse(res, 200, {
                success: true,
                message: "Healthy",
                data: {
                    database: "up",
                    redis: "up",
                    uptime: `${Math.floor(process.uptime())}secs`,
                    timestamp: new Date(Date.now())
                }
            });
        } catch (error) {
            throw new AppError(503, "Unhealthy");
        }
    });
}

export const healthCheckController = new HealthCheckController();