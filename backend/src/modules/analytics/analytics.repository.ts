import { ClickAnalytics, Prisma } from "../../../generated/prisma/index.js";
import prisma from "../../config/prisma.config.js";
import { measureQuery } from "../../shared/utils/measureQuery.js";
import { IAnalyticsRepository } from "./analytics.interface.js";
import { GetUrlAnalyticsQueryDTO } from "./analytics.schema.js";
import { CreateClickAnalyticsType } from "./analytics.type.js";

export class AnalyticsRepository implements IAnalyticsRepository {
    async createClickAnalytics(data: CreateClickAnalyticsType): Promise<void> {
        await measureQuery(
            "createClickAnalytics",
            () => {
                // batch processing
                return prisma.$transaction([
                    prisma.shortURL.updateMany({
                        where: {
                            id: data.shortURLId
                        },
                        data: {
                            clickCount: {
                                increment: 1
                            }
                        }
                    }),

                    prisma.clickAnalytics.create({
                        data
                    })
                ]);
                // return prisma.clickAnalytics.create({
                //     data
                // });
            }
        );
    }

    async findUrlAnalytics(userId: string, shortURLId: string, filters: GetUrlAnalyticsQueryDTO): Promise<{
        clickAnalytics: ClickAnalytics[],
        nextCursor: string | null;
        hasNext: boolean;
    }> {
        return measureQuery(
            "findUrlAnalytics",
            async () => {
                const { limit, cursor, sortBy } = filters;
                const appliedLimit = limit || 5;

                const orderBy: Prisma.ClickAnalyticsOrderByWithRelationInput[] = sortBy === "oldest" ?
                    [
                        { clickedAt: "asc" },
                        { id: "asc" }
                    ] :
                    [
                        { clickedAt: "desc" },
                        { id: "desc" }
                    ];

                const clickAnalytics = await prisma.clickAnalytics.findMany({
                    where: {
                        shortURLId,
                        shortURL: {
                            userId
                        }
                    },
                    take: appliedLimit + 1,
                    skip: cursor ? 1 : 0,
                    cursor: cursor ? { id: cursor } : undefined,
                    orderBy
                });

                const hasNext = clickAnalytics.length > appliedLimit;
                let nextCursor: string | null = null;

                if (hasNext) {
                    clickAnalytics.pop();
                    nextCursor = clickAnalytics[appliedLimit - 1].id;
                }

                return {
                    clickAnalytics,
                    nextCursor,
                    hasNext
                };
            }
        );
    }
}