'use strict';
import {AppError} from "../middlewares/error.middleware";
import {NextFunction, Response,Request } from "express";
import { toProjectResponse } from '../mappers/project.mapper';
import {createProjectService, getProjectsService, getProjectByIdService, updateProjectService, deleteProjectByIdService} from "../service/project.service";

export const createProjectController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const userId: string | undefined = req.user?.id
        if(!userId) {
            throw new AppError('Authorization error', 401)
        }
        const {workspaceId, name, budget,  currency, status, clientsIds, team} = req.body ?? {};
        if(!name || !workspaceId) {
            throw new AppError('Please enter a valid name, workspaceId ', 400)
        }
        const result = await createProjectService({project: { workspaceId, name, budget,  currency, status, clientsIds, team, userId}});
        return res.status(201).json({ project: toProjectResponse(result.project) });
    }
    catch(err){
        next(err)
    }
}

const toOptionalString = (value: unknown): string | undefined =>
    typeof value === 'string' && value.trim().length > 0 ? value : undefined;

export const getProjectsController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const userId = req.user?.id;
        if(!userId) {
            throw new AppError('Authorization error', 401)
        }
        const filters = {
            workspaceId: toOptionalString(req.query.workspaceId),
            status: toOptionalString(req.query.status),
            team: toOptionalString(req.query.team),
        };

        const result = await getProjectsService(userId, filters)

        return res.status(200).json({
            projects: result.projects.map(toProjectResponse),
        });
    }
    catch(err){
        next(err)
    }
}

export const getProjectByIdController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const userId = req.user?.id;
        if(!userId) {
            throw new AppError('Authorization error', 401)
        }
        const projectId = req.params.id
        if(!projectId || typeof projectId !== 'string') {
            throw new AppError('You need to write right id', 400)
        }
        const result = await getProjectByIdService({projectId, userId});
        if (!result?.project) {
            throw new AppError('Project not found', 404);
        }

        return res.status(200).json({ project: toProjectResponse(result.project) });
    }
    catch(err){
        next(err)
    }
}

export const updateProjectController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const userId = req.user?.id;
        if(!userId) {
            throw new AppError('Authorization error', 401)
        }
        const projectId = req.params.id
        if(!projectId || typeof projectId !== 'string' ) {
            throw new AppError('You need to write right id', 400)
        }
        const { workspaceId, name, budget,  currency, status, clientsIds, team} = req.body ?? {};
        if (workspaceId !== undefined) {
            throw new AppError('workspaceId cannot be updated', 400);
        }
        const result = await updateProjectService({project: {projectId, name, budget, userId, currency, status, clientsIds, team}});

        if (!result?.project) {
            throw new AppError('Project not found', 404);
        }
        return res.status(200).json({ project: toProjectResponse(result.project) });
    }
    catch(err){
        next(err)
    }
}

export const deleteProjectByIdController = async (req : Request, res: Response, next:NextFunction) => {
    try {
        const userId = req.user?.id;
        if(!userId) {
            throw new AppError('Authorization error', 401)
        }
        const projectId = req.params.id
        if(!projectId || typeof projectId !== 'string') {
            throw new AppError('You need to write right id', 400)
        }
        await deleteProjectByIdService({userId, projectId})
        return res.status(200).json({message: 'Project was deleted successfully.'})
    }
    catch(err){
        next(err)
    }
}