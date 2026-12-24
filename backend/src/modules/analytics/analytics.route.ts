import express from "express";
import { authenticationMiddleware } from "../../shared/middlewares/authentication.middleware.js";
import { validate } from "../../shared/middlewares/validate.middleware.js";
import { getUrlAnalyticsParamsSchema, getUrlAnalyticsQuerySchema } from "./analytics.schema.js";
import { analyticsController } from "./analytics.controller.js";

const router = express.Router();

router.route("/url/:shortURLId").get(
    authenticationMiddleware,
    validate(getUrlAnalyticsParamsSchema, "params"),
    validate(getUrlAnalyticsQuerySchema, "query"),
    analyticsController.getUrlAnalyticsController
);

export default router;