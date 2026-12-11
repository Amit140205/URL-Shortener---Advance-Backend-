export type UserResponseType = {
    id: string;
    email: string;
    createdAt: Date;
};

export type CreateSessionType = {
    id: string;
    userId: string;
    refreshTokenHash: string;
    userAgent?: string;
    ipAddress?: string;
    expiredAt: Date;
};