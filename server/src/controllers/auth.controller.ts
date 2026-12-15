'use strict';
import {AppError} from "../middlewares/error.middleware";
import {register, login, refresh, logout, logoutAll} from "../service/auth.service";
import {NextFunction, Response,Request } from "express";

export const registerController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const {name, email, password} = req.body;
        if(!name || !email || !password) {
            throw new AppError('Please enter a valid email, name, password', 400)
        }
        const result = await register({name, email, password});
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000
        })
        return res.status(201).json({ accessToken: result.accessToken, user:{id: result.user.id, name: result.user.name, email: result.user.email}});
    }
    catch(err){
        console.error(err);
        next(err)
    }
}

export const loginController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const {email, password} = req.body ?? {};
        if(!email || !password) {
            throw new AppError('Please enter a valid email, password', 400)
        }
        const result = await login({email, password});
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000
        })
        return res.status(200).json({ accessToken: result.accessToken, user:{id: result.user.id, name: result.user.name, email: result.user.email}});
    }
    catch(err){
        console.error(err);
        next(err)
    }
}

export const refreshController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const refreshToken: string | undefined = req.cookies?.refreshToken;
        if(!refreshToken ) {
            throw new AppError('You need to authorize your account', 401)
        }
        const result = await refresh({refreshToken});
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000
        })
        return res.status(200).json({ accessToken: result.accessToken});
    }
    catch(err){
        console.error(err);
        next(err)
    }
}

export const clearCookie = (req : Request, res : Response, next:NextFunction) => {
    res.clearCookie('refreshToken', { httpOnly: true, secure: false, sameSite: 'strict' })
    return res.status(200).json({ message: 'Logged out successfully'});
}
export const logoutController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const refreshToken: string | undefined = req.cookies?.refreshToken;
        if(!refreshToken ) {
            return clearCookie(req , res, next)
        }
        const result = await logout({refreshToken});
        return clearCookie(req , res, next)
    }
    catch(err){
        console.error(err);
        next(err)
    }
}

export const logoutAllController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const userId = req.user?.id
        if(!userId ) {
            throw new AppError('You need to authorize your account', 401)
        }
        const result = await logoutAll({userId})
        return clearCookie(req , res, next)
    }
    catch(err){
        console.error(err);
        next(err)
    }
}