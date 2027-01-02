import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { requestLogger } from "./shared/middlewares/request-logger.middleware.js";
import { env } from "./config/env.config.js";
import { globalErrorHandler } from "./shared/middlewares/global-error.middleware.js";

export const app = express();

// app.set("trust proxy", 1); // only if we are using nginx, AWS etc as proxy server
// otherwise express might identify the proxies IP address instead of actual client's IP address

// remove express fingerprinting
app.disable("x-powered-by");

app.use(helmet());

// cors
app.use(cors({
    origin: env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE"]
}));

// request logger
app.use(requestLogger);

// healthcheck
// app.get("/health-check", (_req: Request, res: Response) => {
//     sendResponse(res, 200, {
//         success: true,
//         message: "Server is healthy",
//         data: {
//             uptime: `${Math.floor(process.uptime())}secs`,
//             timestamp: new Date(Date.now())
//         }
//     });
// });

// production grade health check route
import healthRouter from "./modules/health-check/health-check.route.js";

app.use("/health-check", healthRouter);

import { rateLimiter } from "./shared/middlewares/rate-limiter.middleware.js";
// global-rate-limiter
app.use(rateLimiter.globalRateLimiter);


// limited payload
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// cookie-parser
app.use(cookieParser());


import authRouter from "./modules/auth/auth.route.js";
import urlRouter from "./modules/url/url.route.js";
import analyticsRouter from "./modules/analytics/analytics.route.js";

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/urls", urlRouter);
app.use("/api/v1/analytics", analyticsRouter);

// global error handler
app.use(globalErrorHandler);