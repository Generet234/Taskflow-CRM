import {NextFunction, Request,Response } from "express";
import {AppError} from "./error.middleware";
import {jwtSecretAccess} from "../config/env";
import jwt, {JwtPayload} from "jsonwebtoken";
interface AuthUserPayload {
    id: string;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUserPayload;
        }
    }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction){
    try{
        const authorization = req.headers['authorization'];
        if (!authorization || authorization.split(' ')[0] !== 'Bearer') {
            throw new AppError('Not authorized', 401);
        }
        const token = authorization?.split(' ')[1];
        if (!token) throw new AppError('No token provided', 401);
        let decoded = jwt.verify(token, jwtSecretAccess) as JwtPayload & AuthUserPayload
        req.user = { id: decoded.id }
        next()
    }
    catch(err){
        if(err instanceof AppError){
            return next(err)
        }
        return next(new AppError('Invalid or expired access token', 401))
    }
}