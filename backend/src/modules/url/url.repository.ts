import { ShortURL } from "../../../generated/prisma/index.js";
import prisma from "../../config/prisma.config.js";
import { measureQuery } from "../../shared/utils/measureQuery.js";
import { IURLRepository } from "./url.interface.js";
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
}