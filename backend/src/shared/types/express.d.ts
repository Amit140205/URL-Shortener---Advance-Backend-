import { GetShortURLsByUserIdDTO } from "../../modules/url/url.schema.ts";

declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                sessionId: string;
            };
        }

        interface Locals {
            validated?: GetShortURLsByUserIdDTO;
        }
    }
}

export { };