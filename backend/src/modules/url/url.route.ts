import express from "express";
import { validate } from "../../shared/middlewares/validate.middleware.js";
import { createShortURLSchema, getShortURLsByUserIdSchema, shortCodeParamsSchema } from "./url.schema.js";
import { urlController } from "./url.controller.js";
import { authenticationMiddleware } from "../../shared/middlewares/authentication.middleware.js";
import { rateLimiter } from "../../shared/middlewares/rate-limiter.middleware.js";

const router = express.Router();

router.route("/create-shortURL").post(
    authenticationMiddleware,
    rateLimiter.shortURLIpRateLimiter,
    rateLimiter.shortURLUserIdRateLimiter,
    validate(createShortURLSchema, "body"),
    urlController.createShortURLController
);

router.route("/:shortCode").get(
    validate(shortCodeParamsSchema, "params"),
    urlController.redirectToOriginalURL
);

router.route("/update-shortURL/:shortCode").patch(
    authenticationMiddleware,
    rateLimiter.shortURLIpRateLimiter,
    rateLimiter.shortURLUserIdRateLimiter,
    validate(shortCodeParamsSchema, "params"),
    urlController.updateShortURLController
);

router.route("/").get(
    authenticationMiddleware,
    validate(getShortURLsByUserIdSchema, "query"),
    urlController.getShortURLsByUserIdController
);

export default router;