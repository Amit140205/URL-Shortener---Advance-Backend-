import { IAnalyticsRepository } from "./analytics.interface.js";
import { GetUrlAnalyticsQueryDTO } from "./analytics.schema.js";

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

    async getUrlAnalytics(userId: string, shortUrlId: string, filters: GetUrlAnalyticsQueryDTO) {
        const result = await this.analyticsRepo.findUrlAnalytics(userId, shortUrlId, filters);

        return result;
    }
}