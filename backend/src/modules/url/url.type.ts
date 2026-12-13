export type CreateShortURLType = {
    userId: string;
    originalURL: string;
    shortCode: string;
};

export type URLResponseType = {
    id: string;
    userId: string;
    originalURL: string;
    shortCode: string;
    createdAt: Date;
};

export type UpdateShortURLType = {
    userId: string;
    oldShortCode: string;
    newShortCode: string;
};

export type ShortURLCachePayload = {
    shortURLId: string;
    originalURL: string;
};