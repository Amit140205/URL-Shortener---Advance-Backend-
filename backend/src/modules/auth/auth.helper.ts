import { signAccessToken, signRefreshToken } from "../../shared/utils/jwt.js";
import crypto from "crypto";

export const createAuthSession = (userId: string) => {
    const sessionId = generateSessionId();

    const accessToken = signAccessToken({ userId, sessionId });
    const refreshToken = signRefreshToken({ userId, sessionId });

    const hashedRefreshToken = hashRefreshToken(refreshToken);

    return {
        sessionId,
        accessToken,
        refreshToken,
        hashedRefreshToken
    };
};


export const generateSessionId = () => {
    return crypto.randomUUID();
};

export const hashRefreshToken = (refreshToken: string): string => {
    return crypto.createHash("sha256").update(refreshToken).digest("hex");
};
