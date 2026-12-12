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