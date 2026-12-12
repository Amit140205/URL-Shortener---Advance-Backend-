import { Prisma } from "../../../generated/prisma/index.js";
import { AppError } from "../../shared/errors/AppError.js";
import { JWTPayload } from "../../shared/types/types.js";
import { IAuthRepository } from "../auth/auth.interface.js";
import { createShortCode } from "./url.helper.js";
import { IURLRepository } from "./url.interface.js";
import { CreateShortURLDTO } from "./url.schema.js";
import { URLResponseType } from "./url.type.js";

const MAX_RETRIES = 5;

export class URLService {
    constructor(private urlRepo: IURLRepository, private authRepo: IAuthRepository) { }

    async createShortURL(user: JWTPayload, data: CreateShortURLDTO): Promise<{
        shortURL: URLResponseType;
    }> {
        // works but better production grade approach (here we are using 2 db queries,
        // can be done using a single db query, as ShortURL table already has unique constraint on shortCode)

        //     let shortCode: string = "";
        //     let isUnique: boolean = false;

        //     for (let i = 0; i < MAX_RETRIES; i++) {
        //         shortCode = createShortCode();
        //         const existingShortURL = await this.urlRepo.findByShortCode(shortCode);

        //         if (!existingShortURL) {
        //             isUnique = true;
        //             break;
        //         }
        //     }

        //     if (!isUnique) {
        //         throw new AppError(409, "Unable to create short URL");
        //     }

        //     const result = await this.urlRepo.createShortURL({
        //         userId,
        //         originalURL: data.originalURL,
        //         shortCode
        //     });

        //     return result;

        const { userId, sessionId } = user;
        const existingUser = await this.authRepo.findUserByUserIdAndSessionId(userId, sessionId);

        if (!existingUser) {
            throw new AppError(401, "Invalid or expired session");
        }

        for (let i = 0; i < MAX_RETRIES; i++) {
            const shortCode = createShortCode();

            try {
                const result = await this.urlRepo.createShortURL({
                    userId: userId,
                    originalURL: data.originalURL,
                    shortCode
                });

                return {
                    shortURL: result
                };
            } catch (error) {
                if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
                    continue;
                }

                throw error;
            }
        }

        throw new AppError(409, "Unable to create short url. Please try again");
    }

    async getOriginalURLFromShortCode(shortCode: string): Promise<{
        originalURL: string;
    }> {
        const shortURL = await this.urlRepo.findByShortCode(shortCode);

        if (!shortURL) {
            throw new AppError(404, "Short URL not found");
        }

        return {
            originalURL: shortURL.originalURL
        };
    }
}