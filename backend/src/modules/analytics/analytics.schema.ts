import z from "zod";

export const getUrlAnalyticsParamsSchema = z.object({
    shortURLId: z.cuid2()
}).strict();

export const getUrlAnalyticsQuerySchema = z.object({
    limit: z.coerce.number()
        .min(1, "limit must be atleast one")
        .max(10, "limit can not be more than 10").optional(),
    cursor: z.cuid2().optional(),
    sortBy: z.enum(["latest", "oldest"]).optional()
}).strict();

export type GetUrlAnalyticsParamsDTO = z.infer<typeof getUrlAnalyticsParamsSchema>;
export type GetUrlAnalyticsQueryDTO = z.infer<typeof getUrlAnalyticsQuerySchema>;