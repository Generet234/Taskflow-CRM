
import {AppError} from "../middlewares/error.middleware";
import {Project} from '../types/models.types'
import {Types} from "mongoose";
import {WorkspaceModel} from "../models/workspace.model";
import {ProjectModel} from "../models/project.model";
const PROJECT_STATUSES = ['active', 'completed', 'archived', 'declined'] as const;
const PROJECT_CURRENCIES = ['USD' , 'EUR' , 'UAH'] as const;

function isProjectStatus(val: unknown): val is Project['status'] {
    return typeof val === 'string' && (PROJECT_STATUSES as readonly string[]).includes(val);
}

function isProjectCurrencies(val: unknown): val is Project['currency'] {
    return typeof val === 'string' && (PROJECT_CURRENCIES as readonly string[]).includes(val);
}

async function ensureWorkspaceAccess({workspaceId, userId}: {workspaceId: string, userId: string}) {
    if(!workspaceId) throw new AppError("Workspace id must be provided", 400);
    if(!userId) throw new AppError("user id must be provided", 400);
    if (!Types.ObjectId.isValid(workspaceId)) {
        throw new AppError("Invalid workspace id", 400);
    }
    const workspace = await WorkspaceModel.findById(workspaceId)
    if(!workspace) throw new AppError("workspace not found", 404);
    const isOwner = workspace.ownerId.toString() === userId;
    const isMember =
        workspace.members?.some((memberId) => memberId.toString() === userId) ?? false;
    if(!isOwner && !isMember) {
        throw new AppError("Forbidden", 403);
    }
    return {userId, workspaceId, workspace};
}
async function ensureProjectAccess({userId, projectId}: {userId: string, projectId: string}) {
    if(!projectId) throw new AppError("projectId must be provided", 404);
    const project = await ProjectModel.findById(projectId);
    if (!project) {
        throw new AppError("Project not found", 404);
    }
    const workspace = await WorkspaceModel.findById(project.workspaceId);
    if (!workspace) {
        throw new AppError("Workspace not found", 404);
    }
    const isWorkspaceMember =
        workspace.ownerId.toString() === userId ||
        workspace.members?.some((memberId) => memberId.toString() === userId);

    if (!isWorkspaceMember) {
        throw new AppError("Forbidden", 403);
    }

    return { project, workspace };
}
export async function createProjectService( {project: { workspaceId, name, budget,  currency, status, clientsIds, team, userId}}: {project: {workspaceId: string, name: string, budget: number,  currency:Project['currency'] , status: Project['status'], clientsIds?: Project['clientsIds'] , team?: Project['team'], userId:string }})  {
    try{
        await ensureWorkspaceAccess({workspaceId, userId})
        if(!isProjectStatus(status)) throw new AppError("Status is invalid", 400);
        if(!isProjectCurrencies(currency)) throw new AppError("Currency is invalid", 400);
        const createdProject = new ProjectModel({name, workspaceId, userId, budget, currency, status, clientsIds, team});
        await createdProject.save()
        return {project : createdProject};
    }
    catch(err){
        console.error(err);
        if (err instanceof AppError) throw err;
        throw new AppError('Something went wrong', 500)
    }
}

export async function getProjectsService(userId: string,
                               filters: {
                                   workspaceId?: string;
                                   status?: string;
                                   team?: string;
                               } = {})  {
    try{
        const query: {
            workspaceId?: Types.ObjectId | { $in: Types.ObjectId[] };
            status?: Project['status'];
            team?: Types.ObjectId | { $in: Types.ObjectId[] };
        } = {};

        if(filters.team && !Types.ObjectId.isValid(filters.team)) throw new AppError("Invalid team", 400);
        if(userId && !Types.ObjectId.isValid(userId)) throw new AppError("Invalid user", 400);

        if (filters.workspaceId) {
            await ensureWorkspaceAccess({workspaceId:filters.workspaceId, userId})
            query.workspaceId = new Types.ObjectId(filters.workspaceId);
        } else {
            const userObjectId = new Types.ObjectId(userId);
            const workspaces = await WorkspaceModel.find({ $or: [{ ownerId: userObjectId }, { "members.userId": userObjectId }] }).select('_id').lean()
            const workspaceIds = workspaces.map((w) => w._id as Types.ObjectId)
            if (workspaceIds.length === 0) {
                return { projects: [] };
            }

            query.workspaceId = {$in: workspaceIds};
        }

        if(filters.status && isProjectStatus(filters.status)) {
            query.status = filters.status
        }
        if(filters.team) {
            query.team = new Types.ObjectId(filters.team)
        }



        const projects = await ProjectModel.find(query).sort({ createdAt: -1 }).lean()
        return {projects}
    }
    catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError('Something went wrong', 500)
    }
}

export async function getProjectByIdService({projectId, userId} : {projectId: string, userId: string})  {
    try{
        await ensureProjectAccess({userId, projectId})

        const project = await ProjectModel.findById(projectId).lean();
        if(!project) throw new AppError('project not found', 404);
        return {project}
    }
    catch(error){
        if (error instanceof AppError) throw error;
        throw new AppError('Something went wrong', 500)
    }
}

export async function updateProjectService({project: {projectId, name, budget, userId, currency, status, clientsIds, team}} : {project: {projectId: string, name: string, budget: number, userId: string, currency: Project['currency'], status: Project['status'], clientsIds: Project['clientsIds'], team: Project['team']}})  {
    try{
        await ensureProjectAccess({userId, projectId})
        const project = await ProjectModel.findByIdAndUpdate(projectId, {name, budget, currency, status, clientsIds, team }, {new: true, runValidators: true})
        return {project}
    }
    catch(error){
        if (error instanceof AppError) throw error;
        throw new AppError('Something went wrong', 500)
    }
}

export async function deleteProjectByIdService({userId, projectId}: {projectId: string, userId: string})  {
    try{
        await ensureProjectAccess({userId, projectId})
        await ProjectModel.findByIdAndDelete(projectId)
        return {deletedProjectId: projectId }
    }
    catch(error){
        if (error instanceof AppError) throw error;
        throw new AppError('Something went wrong', 500)
    }
}
