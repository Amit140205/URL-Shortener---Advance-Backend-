declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                sessionId: string;
            };
        }

        interface Locals {
            validated?: unknown;
        }
    }
}

export { };