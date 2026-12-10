import { Response } from "express";
import { APIResponse } from "../types/types.js";

export const sendResponse = <T>(res: Response, statusCode: number, payload: APIResponse<T>) => {
    return res.status(statusCode).json(payload);
};