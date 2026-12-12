import { ShortURL } from "../../../generated/prisma/index.js";
import { CreateShortURLType, URLResponseType } from "./url.type.js";

export interface IURLRepository {
    createShortURL(data: CreateShortURLType): Promise<URLResponseType>;

    findByShortCode(shortCode: string): Promise<ShortURL | null>;
}