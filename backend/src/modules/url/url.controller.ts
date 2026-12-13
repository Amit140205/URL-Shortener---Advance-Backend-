import { Request, Response } from "express";
import { catchAsync } from "../../shared/utils/catchAsync.js";
import { urlService } from "./url.container.js";
import { URLService } from "./url.service.js";
import { sendResponse } from "../../shared/utils/sendResponse.js";
import { JWTPayload } from "../../shared/types/types.js";

class URLController {

    constructor(private urlService: URLService) { }

    createShortURLController = catchAsync(async (req: Request, res: Response) => {
        const { user } = req;
        const result = await this.urlService.createShortURL(user as JWTPayload, req.body);

        sendResponse(res, 200, {
            success: true,
            message: "Short URL created successfully",
            data: result
        });
    });

    redirectToOriginalURL = catchAsync(async (req: Request, res: Response) => {
        const { shortCode } = req.params;
        const result = await this.urlService.getOriginalURLFromShortCode(shortCode as string);

        return res.status(302).redirect(result.originalURL);
    });

    updateShortURLController = catchAsync(async (req: Request, res: Response) => {
        const { user } = req;
        const { shortCode } = req.params;

        const result = await this.urlService.updateShortURL(user as JWTPayload, shortCode as string);

        sendResponse(res, 200, {
            success: true,
            message: "ShortURL updated successfully",
            data: result
        });
    });
}

export const urlController = new URLController(urlService);