import { Response } from "express";
import { env } from "../../config/env.config.js";

export const setCookie = (res: Response, refreshToken: string): void => {
    res.cookie(
        "refreshToken",
        refreshToken,
        {
            httpOnly: true,
            secure: env.NODE_ENV === "PRODUCTION",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/v1/auth/refresh-token"
        }
    );
};

export const clearCookie = (res: Response) => {
    res.clearCookie(
        "refreshToken",
        {
            httpOnly: true,
            secure: env.NODE_ENV === "PRODUCTION",
            sameSite: "lax"
        }
    );
};