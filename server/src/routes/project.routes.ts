import express from 'express';
import {authMiddleware} from '../middlewares/auth.middleware'
import {
    createProjectController, deleteProjectByIdController,
    getProjectByIdController,
    getProjectsController,
    updateProjectController
} from "../controllers/project.controller";
const router = express.Router()

router.post('/', authMiddleware, createProjectController)

router.get("/", authMiddleware, getProjectsController)

router.get("/:id", authMiddleware, getProjectByIdController)

router.patch("/:id", authMiddleware, updateProjectController)

router.delete('/:id', authMiddleware, deleteProjectByIdController)

export default router;