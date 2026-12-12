import express from "express";
import { validate } from "../../shared/middlewares/validate.middleware.js";
import { loginUserSchema, registerUserSchema } from "./auth.schema.js";
import { authController } from "./auth.controller.js";
import { authenticationMiddleware } from "../../shared/middlewares/authentication.middleware.js";

const router = express.Router();

router.route("/register").post(
    validate(registerUserSchema, "body"),
    authController.registerUserController
);

router.route("/login").post(
    validate(loginUserSchema, "body"),
    authController.loginUserController
);

router.route("/me").get(
    authenticationMiddleware,
    authController.loggedInUserController
);

router.route("/refresh-token").post(
    authController.refreshSessionController
);

router.route("/logout").post(authController.logoutController);

router.route("/logout-all").post(authenticationMiddleware, authController.logoutAllController);

export default router;