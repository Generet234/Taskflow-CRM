import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";

export class AppError extends Error {
    public readonly statusCode: number;

    constructor(message: string, statusCode = 400) {
        super(message);
        this.statusCode = statusCode;
        Object.setPrototypeOf(this, AppError.prototype);
    }
}

export const errorHandler = (
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            message: err.message,
        });
    }
    // @ts-ignore
    if('type' in err && err.type === 'entity.parse.failed') {
        return res.status(400).json({
            message: 'Invalid JSON in request body',
        });
    }

    if (err instanceof mongoose.Error.CastError) {
        return res.status(400).json({
            message: `Invalid ${err.path}: ${err.value}`,
        });
    }

    if (err instanceof mongoose.Error.ValidationError) {
        return res.status(400).json({
            message: err.message,
        });
    }

    if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code?: unknown }).code === 11000
    ) {
        return res.status(409).json({
            message: "Duplicate key error",
        });
    }

    console.error(err);
    return res.status(500).json({
        message: "Internal server error",
    });
};