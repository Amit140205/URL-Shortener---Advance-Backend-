import express from "express";
import { validate } from "../../shared/middlewares/validate.middleware.js";
import { createShortURLSchema, shortCodeParamsSchema } from "./url.schema.js";
import { urlController } from "./url.controller.js";
import { authenticationMiddleware } from "../../shared/middlewares/authentication.middleware.js";

const router = express.Router();

router.route("/create-shortURL").post(
    authenticationMiddleware,
    validate(createShortURLSchema, "body"),
    urlController.createShortURLController
);

router.route("/:shortCode").get(
    validate(shortCodeParamsSchema, "params"),
    urlController.redirectToOriginalURL
);

router.route("/update-shortURL/:shortCode").patch(
    authenticationMiddleware,
    validate(shortCodeParamsSchema, "params"),
    urlController.updateShortURLController
);

export default router;