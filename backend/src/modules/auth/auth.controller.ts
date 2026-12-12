import { Request, Response } from "express";
import { catchAsync } from "../../shared/utils/catchAsync.js";
import { authService } from "./auth.container.js";
import { clearCookie, setCookie } from "../../shared/utils/cookie.js";
import { sendResponse } from "../../shared/utils/sendResponse.js";
import { AuthService } from "./auth.service.js";
import { JWTPayload } from "../../shared/types/types.js";

class AuthController {
    constructor(private authService: AuthService) { }

    registerUserController = catchAsync(async (req: Request, res: Response) => {
        const result = await this.authService.registerUser(req.body, req.headers["user-agent"] as string, req.ip as string);

        setCookie(res, result.refreshToken);

        sendResponse(res, 201, {
            success: true,
            message: "User registered successfully",
            data: {
                user: result.user,
                accessToken: result.accessToken
            }
        });
    });

    loginUserController = catchAsync(async (req: Request, res: Response) => {
        const result = await this.authService.loginUser(req.body, req.headers["user-agent"] as string, req.ip as string);

        setCookie(res, result.refreshToken);

        sendResponse(res, 200, {
            success: true,
            message: "User login successfully",
            data: {
                user: result.user,
                accessToken: result.accessToken
            }
        });
    });

    loggedInUserController = catchAsync(async (req: Request, res: Response) => {
        const { user } = req;
        const result = await this.authService.loggedInUser(user as JWTPayload);

        sendResponse(res, 200, {
            success: true,
            message: "User fetched successfully",
            data: result
        });
    });

    refreshSessionController = catchAsync(async (req: Request, res: Response) => {
        const refreshToken = req.cookies?.refreshToken || req.headers.authorization?.replace("Bearer ", "");

        const result = await this.authService.refreshSession(
            refreshToken as string,
            req.headers["user-agent"] as string,
            req.ip as string
        );

        setCookie(res, result.refreshToken);

        sendResponse(res, 200, {
            success: true,
            message: "Refresh token rotated successfully",
            data: {
                accessToken: result.accessToken
            }
        });
    });

    logoutController = catchAsync(async (req: Request, res: Response) => {
        const refreshToken = req.cookies?.refreshToken || req.headers.authorization?.replace("Bearer ", "");

        await this.authService.logout(refreshToken as string);

        clearCookie(res);

        sendResponse(res, 200, {
            success: true,
            message: "User logged out successfully"
        });
    });

    logoutAllController = catchAsync(async (req: Request, res: Response) => {
        const { user } = req;

        const result = await this.authService.logoutAll(user?.userId as string);

        clearCookie(res);

        sendResponse(res, 200, {
            success: true,
            message: result ? "User logged out from all devices" : "Already logged out"
        });
    });
}

export const authController = new AuthController(authService);

