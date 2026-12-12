import { Session, User } from "../../../generated/prisma/index.js";
import prisma from "../../config/prisma.config.js";
import { IAuthRepository } from "./auth.interface.js";
import { CreateSessionType, UserResponseType } from "./auth.type.js";

export class AuthRepository implements IAuthRepository {
    // user
    async findUserByEmail(email: string): Promise<User | null> {
        return await prisma.user.findUnique({
            where: {
                email
            }
        });
    }

    async createUser(data: { email: string; passwordHash: string; }): Promise<UserResponseType> {
        return await prisma.user.create({
            data,
            select: {
                id: true,
                email: true,
                createdAt: true
            }
        });
    }

    async findUserByUserIdAndSessionId(userId: string, sessionId: string): Promise<UserResponseType | null> {
        return await prisma.user.findFirst({
            where: {
                id: userId,
                sessions: {
                    some: {
                        id: sessionId,
                        isRevoked: false,
                        expiredAt: {
                            gt: new Date()
                        }
                    }
                }
            },
            select: {
                id: true,
                email: true,
                createdAt: true
            }
        });
    }

    // session
    async createSession(data: CreateSessionType): Promise<void> {
        await prisma.session.create({
            data
        });
    }

    async findSessionBySessionIdAndUserId(sessionId: string, userId: string): Promise<Session | null> {
        return await prisma.session.findUnique({
            where: {
                id: sessionId,
                userId,
                isRevoked: false,
                expiredAt: {
                    gt: new Date()
                }
            }
        });
    }

    async revokeAllUserSession(userId: string): Promise<boolean> {
        const result = await prisma.session.updateMany({
            where: {
                userId,
                isRevoked: false
            },
            data: {
                isRevoked: true,
                revokedAt: new Date()
            }
        });

        return result.count > 0;
    }

    async revokeSession(userId: string, sessionId: string): Promise<boolean> {
        const result = await prisma.session.updateMany({
            where: {
                id: sessionId,
                userId,
                isRevoked: false
            },
            data: {
                isRevoked: true,
                revokedAt: new Date()
            }
        });

        return result.count === 1;
    }

    async updateSession(sessionId: string, userId: string, oldRefreshTokenHash: string,
        data: {
            refreshTokenHash: string;
            userAgent?: string;
            ipAddress?: string;
            expiredAt: Date;
        }): Promise<boolean> {
        const result = await prisma.session.updateMany({
            where: {
                id: sessionId,
                userId,
                refreshTokenHash: oldRefreshTokenHash,
                isRevoked: false
            },
            data
        });

        return result.count === 1;
    }
}