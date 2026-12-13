import { CreateClickAnalyticsType } from "./analytics.type.js";

export interface IAnalyticsRepository {
    createClickAnalytics(data: CreateClickAnalyticsType): Promise<void>;
}