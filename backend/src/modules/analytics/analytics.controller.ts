import { analyticsService } from "./analytics.container.js";
import { AnalyticsService } from "./analytics.service.js";

export class AnalyticsController {
    constructor(private analyticsService: AnalyticsService) { }
}

export const analyticsController = new AnalyticsController(analyticsService);