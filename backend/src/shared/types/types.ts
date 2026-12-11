import { JwtPayload as BaseJWTPayload } from "jsonwebtoken";

export type APIResponse<T> = {
    success: boolean;
    message: string;
    data?: T;
};

export type ValidateTarget = "body" | "params" | "query";

export type JWTPayload = {
    userId: string;
    sessionId: string;
};

export interface JWTVerifyResponsePayload extends BaseJWTPayload {
    userId: string;
    sessionId: string;
}