import { ShortURL } from "../../../generated/prisma/index.js";
import prisma from "../../config/prisma.config.js";
import { IURLRepository } from "./url.interface.js";
import { CreateShortURLType, URLResponseType } from "./url.type.js";

export class URLRepository implements IURLRepository {
    async createShortURL(data: CreateShortURLType): Promise<URLResponseType> {
        return await prisma.shortURL.create({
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

    async findByShortCode(shortCode: string): Promise<ShortURL | null> {
        return await prisma.shortURL.findUnique({
            where: {
                shortCode
            }
        });
    }
}