import express from 'express';
import cookieParser from 'cookie-parser';
import {authMiddleware} from '../middlewares/auth.middleware'
import {
    loginController,
    logoutAllController,
    logoutController,
    refreshController,
    registerController
} from "../controllers/auth.controller";
const router = express.Router()

router.post('/register', registerController)

router.post("/login", loginController)

router.post("/refresh", refreshController)

router.post("/logout", authMiddleware, logoutController)

router.post('/logout-all',authMiddleware, logoutAllController)

export default router;
