'use strict';
import {AppError} from "../middlewares/error.middleware";
import {NextFunction, Response,Request } from "express";
import {createTask, deleteTaskById, getTaskById, getTasks, updateTask} from "../service/task.service";

export const createTaskController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const userId = req.user?.id;
        const assigneeId = req.body?.assigneeId;
        if(!userId) {
            throw new AppError('Authorization error', 401)
        }
        const {title, description, projectId, status, priority} = req.body ?? {};
        if(!title || !projectId) {
            throw new AppError('Please enter a valid title, projectId ', 400)
        }
        const result = await createTask({owner: {createdBy: userId,assigneeId: assigneeId },task: {title, description, projectId, status, priority}});
        return res.status(201).json({ task:{id: result.task.id,owner:{assigneeId: result.task.owner.assigneeId, createdBy: result.task.owner.createdBy}, title: result.task.title, description: result.task.description, projectId: result.task.projectId, status: result.task.status, priority: result.task.priority}});
    }
    catch(err){
        next(err)
    }
}

const toOptionalString = (value: unknown): string | undefined =>
    typeof value === 'string' && value.trim().length > 0 ? value : undefined;

export const getTasksController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const userId = req.user?.id;
        if(!userId) {
            throw new AppError('Authorization error', 401)
        }
        const filters = {
            projectId: toOptionalString(req.query.projectId),
            status: toOptionalString(req.query.status),
            priority: toOptionalString(req.query.priority),
        };

        const result = await getTasks(userId, filters)
        
        return res.status(200).json(result);
    }
    catch(err){
        next(err)
    }
}

export const getTaskByIdController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const userId = req.user?.id;
        if(!userId) {
            throw new AppError('Authorization error', 401)
        }
        const taskId = req.params.id
        if(!taskId || typeof taskId !== 'string') {
            throw new AppError('You need to write right id', 400)
        }
        const result = await getTaskById({taskId, userId});
        if (!result?.task) {
            throw new AppError('Task not found', 404);
        }

        return res.status(200).json({ task:{id: result.task.id, owner: { createdBy: result.task.owner.createdBy, assigneeId: result.task.owner.assigneeId }, title: result.task.title, description: result.task.description, projectId: result.task.projectId, status: result.task.status, priority: result.task.priority}});
    }
    catch(err){
        next(err)
    }
}

export const updateTaskController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const userId = req.user?.id;
        if(!userId) {
            throw new AppError('Authorization error', 401)
        }
        const taskId = req.params.id
        if(!taskId || typeof taskId !== 'string' ) {
            throw new AppError('You need to write right id', 400)
        }
        const { title, description, projectId, status, priority, assigneeId, deadline, checklist, messages } = req.body ?? {};
        const result = await updateTask({userId,taskId, data: {title, description, projectId, status, priority,deadline, messages, checklist, ...(assigneeId !== undefined ? { assigneeId } : {})}});
        if (!result?.task) {
            throw new AppError('Task not found', 404);
        }
        return res.status(200).json({ task:{id: result.task.id, owner: { createdBy: result.task.owner.createdBy, assigneeId: result.task.owner.assigneeId}, title: result.task.title, description: result.task.description, projectId: result.task.projectId, status: result.task.status, priority: result.task.priority}});
    }
    catch(err){
        next(err)
    }
}

export const deleteTaskByIdController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const userId = req.user?.id;
        if(!userId) {
            throw new AppError('Authorization error', 401)
        }
        const taskId = req.params.id
        if(!taskId || typeof taskId !== 'string') {
            throw new AppError('You need to write right id', 400)
        }
        await deleteTaskById({taskId, userId})
        return res.status(200).json({message: 'Task was deleted successfully.'})
    }
    catch(err){
        next(err)
    }
}