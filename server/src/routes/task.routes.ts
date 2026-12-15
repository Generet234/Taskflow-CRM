import express from 'express';
import {authMiddleware} from '../middlewares/auth.middleware'
import {roleMiddleware} from '../middlewares/role.middleware'
import {
    createTaskController, deleteTaskByIdController,
    getTaskByIdController,
    getTasksController,
    updateTaskController
} from "../controllers/task.controller";
const router = express.Router()

router.post('/', authMiddleware, createTaskController)

router.get("/", authMiddleware, getTasksController)

router.get("/:id", authMiddleware, getTaskByIdController)

router.patch("/:id", authMiddleware,roleMiddleware('owner'), updateTaskController)

router.delete('/:id', authMiddleware,roleMiddleware('owner'),  deleteTaskByIdController)

export default router;
