import { AppError } from "../../shared/errors/AppError.js";
import { JWTPayload, JWTVerifyResponsePayload } from "../../shared/types/types.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../shared/utils/jwt.js";
import { comparePassword, hashPassword } from "../../shared/utils/password.js";
import { createAuthSession, hashRefreshToken } from "./auth.helper.js";
import { IAuthRepository } from "./auth.interface.js";
import { toUserResponse } from "./auth.mapper.js";
import { LoginUserDTO, RegisterUserDTO } from "./auth.schema.js";
import { UserResponseType } from "./auth.type.js";

export class AuthService {
    constructor(private authRepo: IAuthRepository) { }

    async registerUser(data: RegisterUserDTO, userAgent: string, ipAddress: string): Promise<{
        user: UserResponseType,
        accessToken: string;
        refreshToken: string;
    }> {
        const { email, password } = data;

        const existingUser = await this.authRepo.findUserByEmail(email);

        if (existingUser) {
            throw new AppError(400, "User with this email already exists");
        }

        const hashedPassword = await hashPassword(password);

        const user = await this.authRepo.createUser({ email, passwordHash: hashedPassword });

        const { sessionId, accessToken, refreshToken, hashedRefreshToken } = createAuthSession(user.id);

        await this.authRepo.createSession({
            id: sessionId,
            userId: user.id,
            refreshTokenHash: hashedRefreshToken,
            userAgent,
            ipAddress,
            expiredAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

        return {
            user,
            accessToken,
            refreshToken
        };
    }

    async loginUser(data: LoginUserDTO, userAgent: string, ipAddress: string): Promise<{
        user: UserResponseType;
        accessToken: string;
        refreshToken: string;
    }> {
        const { email, password } = data;

        const existingUser = await this.authRepo.findUserByEmail(email);

        if (!existingUser) {
            throw new AppError(401, "Invalid credentials");
        }

        const isPasswordCorrect = await comparePassword(password, existingUser.passwordHash);

        if (!isPasswordCorrect) {
            throw new AppError(401, "Invalid credentials");
        }

        const { sessionId, accessToken, refreshToken, hashedRefreshToken } = createAuthSession(existingUser.id);

        await this.authRepo.createSession({
            id: sessionId,
            userId: existingUser.id,
            refreshTokenHash: hashedRefreshToken,
            userAgent,
            ipAddress,
            expiredAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

        return {
            user: toUserResponse(existingUser),
            accessToken,
            refreshToken
        };
    }

    async loggedInUser(user: JWTPayload): Promise<{
        user: UserResponseType;
    }> {
        const { userId, sessionId } = user;

        // checking whether userId presents or not
        // and also checking whether sessionId associated with that user or not 
        // and session isRevoked/expired or not

        const existingUser = await this.authRepo.findUserByUserIdAndSessionId(userId, sessionId);

        if (!existingUser) {
            throw new AppError(404, "User not found");
        }

        return {
            user: existingUser
        };
    }

    async refreshSession(refreshToken: string, userAgent: string, ipAddress: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }> {
        if (!refreshToken) {
            throw new AppError(401, "Refresh token missing");
        }

        let decoded: JWTVerifyResponsePayload;

        try {
            decoded = verifyRefreshToken(refreshToken);
        } catch (error) {
            throw new AppError(401, "Invalid or expired refresh token");
        }

        if (!decoded.userId || !decoded.sessionId) {
            throw new AppError(401, "Invalid token payload");
        }

        const { userId, sessionId } = decoded;

        const existingSession = await this.authRepo.findSessionBySessionIdAndUserId(sessionId, userId);

        if (!existingSession) {
            throw new AppError(404, "Session not found");
        }

        const hashedRefreshToken = hashRefreshToken(refreshToken);

        // refresh token reuse detected
        if (hashedRefreshToken !== existingSession.refreshTokenHash) {
            await this.authRepo.revokeAllUserSession(userId);
            throw new AppError(401, "Refresh token reuse detected");
        }

        const newAccessToken = signAccessToken({
            userId,
            sessionId
        });

        const newRefreshToken = signRefreshToken({
            userId,
            sessionId
        });

        const hashedNewRefreshToken = hashRefreshToken(newRefreshToken);

        const isRotated = await this.authRepo.updateSession(
            sessionId,
            userId,
            existingSession.refreshTokenHash,
            {
                refreshTokenHash: hashedNewRefreshToken,
                userAgent,
                ipAddress,
                expiredAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            }
        );

        // ensures atomicity
        if (!isRotated) {
            throw new AppError(401, "Refresh token already used or invalid");
        }

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        };
    }

    async logout(refreshToken: string): Promise<void> {
        if (!refreshToken) {
            throw new AppError(401, "Refresh token missing");
        }

        let decoded: JWTVerifyResponsePayload;
        try {
            decoded = verifyRefreshToken(refreshToken);
        } catch (error) {
            throw new AppError(401, "Invalid or expired token");
        }

        if (!decoded.userId || !decoded.sessionId) {
            throw new AppError(401, "Invalid token payload");
        }

        const { userId, sessionId } = decoded;

        const result = await this.authRepo.revokeSession(userId, sessionId);

        if (!result) {
            throw new AppError(401, "Invalid or already logged out session");
        }
    }

    async logoutAll(userId: string): Promise<boolean> {
        return await this.authRepo.revokeAllUserSession(userId);
    }
}