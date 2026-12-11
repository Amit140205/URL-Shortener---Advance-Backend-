import { env } from "../../config/env.config.js";
import { JWTPayload, JWTVerifyResponsePayload } from "../types/types.js";
import jwt, { SignOptions } from "jsonwebtoken";

export const signAccessToken = (payload: JWTPayload): string => {
    return jwt.sign(
        payload,
        env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: env.ACCESS_TOKEN_EXPIRES_IN as SignOptions["expiresIn"]
        }
    );
};

export const signRefreshToken = (payload: JWTPayload): string => {
    return jwt.sign(
        payload,
        env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as SignOptions["expiresIn"]
        }
    );
};

export const verifyAccessToken = (accessToken: string): JWTVerifyResponsePayload => {
    return jwt.verify(accessToken, env.ACCESS_TOKEN_SECRET) as JWTPayload;
};

export const verifyRefreshToken = (refreshToken: string): JWTVerifyResponsePayload => {
    return jwt.verify(refreshToken, env.REFRESH_TOKEN_SECRET) as JWTPayload;
};
