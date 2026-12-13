import { IAnalyticsRepository } from "./analytics.interface.js";

export class AnalyticsService {
    constructor(
        private analyticsRepo: IAnalyticsRepository
    ) { }

    async recordClick(data: {
        shortURLId: string;
        ipAddress?: string;
        userAgent?: string;
        referer?: string;
    }): Promise<void> {
        await this.analyticsRepo.createClickAnalytics(data);
    }
}