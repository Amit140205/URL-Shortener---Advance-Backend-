import { ZodObject } from "zod";
import { ValidateTarget } from "../types/types.js";
import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.js";

export const validate = (schema: ZodObject<any>, target: ValidateTarget = "body") => {
    return (req: Request, _res: Response, next: NextFunction) => {
        const data = req[target];
        const result = schema.safeParse(data);

        if (!result.success) {
            const errors = result.error.issues.map((err) => ({
                field: err.path.join(""),
                message: err.message
            }));

            throw new AppError(
                400,
                errors.map((err) => (`${err.field}: ${err.message}`)).join(", ")
            );
        }

        req[target] = result.data;
        
        next();
    };
};