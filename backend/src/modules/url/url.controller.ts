import { Request, Response } from "express";
import { catchAsync } from "../../shared/utils/catchAsync.js";
import { urlService } from "./url.container.js";
import { URLService } from "./url.service.js";
import { sendResponse } from "../../shared/utils/sendResponse.js";
import { JWTPayload } from "../../shared/types/types.js";
// import { logger } from "../../config/logger.config.js";
// import { analyticsService } from "../analytics/analytics.container.js";
// import { AnalyticsService } from "../analytics/analytics.service.js";
import { analyticsQueue } from "../../shared/services/queues/analytics.queue.js";
import { logger } from "../../config/logger.config.js";
import { GetShortURLsByUserIdDTO } from "./url.schema.js";

class URLController {

    constructor(
        private urlService: URLService,
        // private analyticsService: AnalyticsService
    ) { }

    createShortURLController = catchAsync(async (req: Request, res: Response) => {
        const { user } = req;
        const result = await this.urlService.createShortURL(user as JWTPayload, req.body);

        sendResponse(res, 200, {
            success: true,
            message: "Short URL created successfully",
            data: result
        });
    });

    redirectToOriginalURL = catchAsync(async (req: Request, res: Response) => {
        const { shortCode } = req.params;
        const result = await this.urlService.getOriginalURLFromShortCode(shortCode as string);

        // record-analytics (synchronous)
        // try {
        //     await this.analyticsService.recordClick({
        //         shortURLId: result.shortURLId,
        //         ipAddress: req.ip as string,
        //         userAgent: req.headers["user-agent"] as string,
        //         referer: req.headers.referer as string
        //     });
        // } catch (error) {
        //     logger.error(`Failed to record click analytics: ${error}`);
        // }

        // adding record-analytics job to analytics-queue (so that it does not block redirect functionality)
        try {
            await analyticsQueue.add(
                "record-analytics",
                {
                    shortURLId: result.shortURLId,
                    ipAddress: req.ip as string,
                    userAgent: req.headers["user-agent"] as string,
                    referer: req.headers.referer as string
                },
                {
                    attempts: 3, // Maximum 3 processing attempts (initial attempt + 2 retries)
                    backoff: {
                        type: "exponential", // Retry delay increases, after each failure (approximately 1s, then 2s...)
                        delay: 1000 // First retry waits 1 second
                    },
                    removeOnComplete: true,
                    removeOnFail: {
                        count: 1000
                    }
                }
            );
        } catch (error) {
            logger.error(`Failed to enqueue record analytics job: ${error}`);
        }

        return res.status(302).redirect(result.originalURL);
    });

    updateShortURLController = catchAsync(async (req: Request, res: Response) => {
        const { user } = req;
        const { shortCode } = req.params;

        const result = await this.urlService.updateShortURL(user as JWTPayload, shortCode as string);

        sendResponse(res, 200, {
            success: true,
            message: "ShortURL updated successfully",
            data: result
        });
    });

    getShortURLsByUserIdController = catchAsync(async (req: Request, res: Response) => {
        const { user } = req;
        const result = await this.urlService.getShortURLsByUserId(
            user?.userId as string,
            res.locals.validated as GetShortURLsByUserIdDTO
        );

        sendResponse(res, 200, {
            success: true,
            message: "User shortURLs fetched successfully",
            data: {
                shortURLs: result.shortURLs,
                metadata: {
                    nextCursor: result.nextCursor,
                    hasNext: result.hasNext
                }
            }
        });
    });
}

// export const urlController = new URLController(urlService, analyticsService);
export const urlController = new URLController(urlService);