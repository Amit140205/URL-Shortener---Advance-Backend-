import { Request, Response } from "express";
import { catchAsync } from "../../shared/utils/catchAsync.js";
import { analyticsService } from "./analytics.container.js";
import { AnalyticsService } from "./analytics.service.js";
import { GetUrlAnalyticsQueryDTO } from "./analytics.schema.js";
import { sendResponse } from "../../shared/utils/sendResponse.js";

export class AnalyticsController {
    constructor(private analyticsService: AnalyticsService) { }

    getUrlAnalyticsController = catchAsync(async (req: Request, res: Response) => {
        const { user } = req;
        const { shortURLId } = req.params;

        const result = await this.analyticsService.getUrlAnalytics(
            user?.userId as string,
            shortURLId as string,
            res.locals.validated as GetUrlAnalyticsQueryDTO
        );

        sendResponse(res, 200, {
            success: true,
            message: result.clickAnalytics.length > 0 ?
                "Url analytics fetched successfully"
                : "No analytics available yet or Unauthorized",
            data: {
                clickAnalytics: result.clickAnalytics,
                metadata: {
                    nextCursor: result.nextCursor,
                    hasNext: result.hasNext
                }
            }
        });
    });
}

export const analyticsController = new AnalyticsController(analyticsService);