import express from "express";
import { healthCheckController } from "./health-check.controller.js";

const router = express.Router();

router.route("/live").get(healthCheckController.live);

router.route("/ready").get(healthCheckController.ready);

router.route("/health").get(healthCheckController.health);

export default router;