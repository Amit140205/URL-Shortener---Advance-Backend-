import { Session, User } from "../../../generated/prisma/index.js";
import { CreateSessionType, UserResponseType } from "./auth.type.js";

export interface IAuthRepository {
    // user
    findUserByEmail(email: string): Promise<User | null>;

    createUser(data: { email: string, passwordHash: string; }): Promise<UserResponseType>;

    findUserByUserIdAndSessionId(userId: string, sessionId: string): Promise<UserResponseType | null>;

    // session
    createSession(data: CreateSessionType): Promise<void>;

    findSessionBySessionIdAndUserId(sessionId: string, userId: string): Promise<Session | null>;

    revokeAllUserSession(userId: string): Promise<boolean>;

    revokeSession(userId: string, sessionId: string): Promise<boolean>;

    updateSession(sessionId: string, userId: string, oldRefreshTokenHash: string, data: {
        refreshTokenHash: string;
        userAgent?: string;
        ipAddress?: string;
        expiredAt: Date;
    }): Promise<boolean>;
}