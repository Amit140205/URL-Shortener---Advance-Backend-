import { ClickAnalytics } from "../../../generated/prisma/index.js";
import { GetUrlAnalyticsQueryDTO } from "./analytics.schema.js";
import { CreateClickAnalyticsType } from "./analytics.type.js";

export interface IAnalyticsRepository {
    createClickAnalytics(data: CreateClickAnalyticsType): Promise<void>;

    findUrlAnalytics(userId: string, shortURLId: string, filters: GetUrlAnalyticsQueryDTO): Promise<{
        clickAnalytics: ClickAnalytics[],
        nextCursor: string | null;
        hasNext: boolean;
    }>;
}