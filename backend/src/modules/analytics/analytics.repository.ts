import prisma from "../../config/prisma.config.js";
import { measureQuery } from "../../shared/utils/measureQuery.js";
import { IAnalyticsRepository } from "./analytics.interface.js";
import { CreateClickAnalyticsType } from "./analytics.type.js";

export class AnalyticsRepository implements IAnalyticsRepository {
    async createClickAnalytics(data: CreateClickAnalyticsType): Promise<void> {
        await measureQuery(
            "createClickAnalytics",
            () => {
                return prisma.clickAnalytics.create({
                    data
                });
            }
        );
    }
}