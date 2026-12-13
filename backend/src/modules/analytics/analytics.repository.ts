import prisma from "../../config/prisma.config.js";
import { IAnalyticsRepository } from "./analytics.interface.js";
import { CreateClickAnalyticsType } from "./analytics.type.js";

export class AnalyticsRepository implements IAnalyticsRepository {
    async createClickAnalytics(data: CreateClickAnalyticsType): Promise<void> {
        await prisma.clickAnalytics.create({
            data
        });
    }
}