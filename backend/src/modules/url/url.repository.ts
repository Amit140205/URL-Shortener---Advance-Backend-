import { Prisma, ShortURL } from "../../../generated/prisma/index.js";
import prisma from "../../config/prisma.config.js";
import { measureQuery } from "../../shared/utils/measureQuery.js";
import { IURLRepository } from "./url.interface.js";
import { GetShortURLsByUserIdDTO } from "./url.schema.js";
import { CreateShortURLType, UpdateShortURLType, URLResponseType } from "./url.type.js";

export class URLRepository implements IURLRepository {

    // testing db query response time

    async createShortURL(data: CreateShortURLType): Promise<URLResponseType> {
        return measureQuery(
            "createShortURL",
            () => {
                return prisma.shortURL.create({
                    data,
                    select: {
                        id: true,
                        userId: true,
                        originalURL: true,
                        shortCode: true,
                        createdAt: true
                    }
                });
            }
        );
        // return await prisma.shortURL.create({
        //     data,
        //     select: {
        //         id: true,
        //         userId: true,
        //         originalURL: true,
        //         shortCode: true,
        //         createdAt: true
        //     }
        // });
    }

    async findByShortCode(shortCode: string): Promise<ShortURL | null> {
        return measureQuery(
            "findByShortCode",
            () => {
                return prisma.shortURL.findUnique({
                    where: {
                        shortCode
                    }
                });
            }
        );
        // return await prisma.shortURL.findUnique({
        //     where: {
        //         shortCode
        //     }
        // });
    }

    async updateShortURL(data: UpdateShortURLType): Promise<boolean> {
        return measureQuery(
            "updateShortURL",
            async () => {
                const shortURL = await prisma.shortURL.updateMany({
                    where: {
                        userId: data.userId,
                        shortCode: data.oldShortCode
                    },
                    data: {
                        shortCode: data.newShortCode
                    }
                });

                return shortURL.count === 1;
            }
        );
        // const shortURL = await prisma.shortURL.updateMany({
        //     where: {
        //         userId: data.userId,
        //         shortCode: data.oldShortCode
        //     },
        //     data: {
        //         shortCode: data.newShortCode
        //     }
        // });

        // return shortURL.count === 1;
    }

    async getTopURLs(limit: number): Promise<ShortURL[]> {
        return measureQuery(
            "getTopURLs",
            () => {
                return prisma.shortURL.findMany({
                    take: limit,
                    orderBy: {
                        clickCount: "desc"
                    }
                });
            }
        );
    }

    async findShortURLsByUserId(userId: string, filters: GetShortURLsByUserIdDTO): Promise<{
        shortURLs: ShortURL[],
        nextCursor: string | null,
        hasNext: boolean;
    }> {
        return measureQuery(
            "findShortURLsByUserId",
            async () => {
                const { limit, cursor, sortBy } = filters;
                const appliedLimit = limit || 5;

                let orderBy: Prisma.ShortURLOrderByWithRelationInput[] = sortBy === "oldest" ?
                    [
                        { createdAt: "asc" },
                        { id: "asc" }
                    ] :
                    [
                        { createdAt: "desc" },
                        { id: "desc" }
                    ];

                const shortURLs = await prisma.shortURL.findMany({
                    where: {
                        userId,
                    },
                    take: appliedLimit + 1,
                    skip: cursor ? 1 : 0,
                    cursor: cursor ? { id: cursor } : undefined,
                    orderBy
                });

                const hasNext = shortURLs.length > appliedLimit;
                let nextCursor: string | null = null;

                if (hasNext) {
                    shortURLs.pop();
                    nextCursor = shortURLs[appliedLimit - 1].id;
                }

                return {
                    shortURLs,
                    nextCursor,
                    hasNext
                };
            }
        );
    }
}