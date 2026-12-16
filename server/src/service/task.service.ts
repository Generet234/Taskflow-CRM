import {UserModel} from '../models/user.model'
import {jwtExpiresInAccess, jwtExpiresInRefresh, jwtSecretAccess, jwtSecretRefresh} from '../config/env';
import jwt from "jsonwebtoken";
import bcrypt from 'bcrypt'
import {AppError} from "../middlewares/error.middleware";
import {CheckList, Task, TaskChangeItem, TaskMessage} from '../types/models.types'
import {Types} from "mongoose";
import {TaskModel} from "../models/task.model";
import {WorkspaceModel} from "../models/workspace.model";
import {ProjectModel} from "../models/project.model";
const TASK_STATUSES = ['active', 'completed', 'archived', 'declined'] as const;
const TASK_PRIORITIES = ["high", "medium", "low"] as const;


function validateObjectId(objectId:string | Types.ObjectId, label:string){
    if(label.trim().length === 0) {
        throw new AppError(`Validate object id needs a non-empty label`, 400);
    }
    if(!Types.ObjectId.isValid(String(objectId))){
        throw new AppError(`Invalid ${label}`, 400);
    }
    return {objectId, label};
}
 function authorizeTask(task: Task, userId: string, role: 'owner' | 'manager' | 'member'  , action: 'read' | 'update' | 'delete') {
    if(action === 'read'){
        return true;
    }
    if(action === 'update'){
        if(role === 'owner' || task.owner.createdBy.toString() === userId || task.owner.assigneeId?.toString() === userId ){
            return true;
        }
        else{
            throw new AppError(`Forbidden`, 403);
        }
    }
    if(action === 'delete'){
        if(task.owner.createdBy.toString() === userId) {
            return true;
        }
        else{
            throw new AppError(`Forbidden`, 403);
        }
    }
    else{
        throw new AppError(`Forbidden`, 403);
    }
}
function isTaskStatus(val: unknown): val is Task['status'] {
    return typeof val === 'string' && (TASK_STATUSES as readonly string[]).includes(val);
}

function isTaskPriority(val: unknown): val is Task['priority'] {
    return typeof val === 'string' && (TASK_PRIORITIES as readonly string[]).includes(val);
}
export async function createTask( {owner,
                                  task: { title, description, projectId, status, priority }}: {owner: {createdBy: string,assigneeId?: string}, task: {description?: string,title: string , projectId: string, status?:Task['status'], priority?: Task['priority']}})  {
    try{
        if(!owner?.createdBy || !title || !projectId){
            throw new AppError('Please enter valid createdBy, title, and projectId',400)
        }
        validateObjectId(owner.createdBy, 'createdBy');
        validateObjectId(projectId, 'projectId');
        let newAssigneeId = ''
        if(!owner.assigneeId){
            newAssigneeId = owner.createdBy.toString();
        }
        validateObjectId(newAssigneeId, 'assigneeId');

        isTaskStatus(status)
        isTaskPriority(priority)

        const createdTask = new TaskModel({title, description: description ?? '' ,projectId: new Types.ObjectId(projectId), status: status ?? 'active', priority: priority ?? 'medium', owner: {createdBy: new Types.ObjectId(owner.createdBy), assigneeId: new Types.ObjectId(owner.assigneeId)}});
        await createdTask.save()
        return {task : createdTask};
    }
    catch(err){
        console.error(err);
        if (err instanceof AppError) throw err;
        throw new AppError('Something went wrong', 500)
    }
}

export async function getTasks(userId: string,
                               filters: {
                                   projectId?: string;
                                   status?: string;
                                   priority?: string;
                               } = {})  {
    try{
        validateObjectId(userId, 'userId')
        const filter: {
            projectId?: Types.ObjectId;
            status?: Task['status'];
            priority?: Task['priority'];
        } = {};
        if (filters.projectId) {
            validateObjectId(filters.projectId, 'projectId');
            filter.projectId = new Types.ObjectId(filters.projectId);
        }

        if (filters.status !== undefined) {
            if (!isTaskStatus(filters.status)) {
                throw new AppError(`Unknown task status: ${filters.status}`, 400);
            }
            filter.status = filters.status;
        }

        if (filters.priority !== undefined) {
            if (!isTaskPriority(filters.priority)) {
                throw new AppError(`Unknown task priority: ${filters.priority}`, 400);
            }
            filter.priority = filters.priority;
        }
        const tasks = await TaskModel.find(filter).sort({ createdAt: -1 }).lean()
        return {tasks}
    }
    catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError('Something went wrong', 500)
    }
}

export async function getTaskById({taskId, userId} : {taskId: string, userId: string})  {
    try{
        if (taskId !== undefined) {
            if(!validateObjectId(taskId, 'taskId')) {
                throw new AppError(`Unknown task taskId ${taskId}`, 400)
            }
        }

        if (userId !== undefined) {
            if (!validateObjectId(userId, 'userId')) {
                throw new AppError(`Unknown task userId: ${userId}`, 400);
            }
        }
        const taskObjectId = new Types.ObjectId(taskId);
        const userObjectId = new Types.ObjectId(userId);

        const task = await TaskModel.findById(taskObjectId).lean();
        if(!task) throw new AppError('task not found', 404);
        const project = await ProjectModel.findById(task.projectId).lean();
        if(!project) throw new AppError('projectId not found', 404);
        const workspace = await WorkspaceModel.findById(project.workspaceId).lean();
        if(!workspace) throw new AppError('workspace not found', 404);
        let role: "owner" | "manager" | "member" | undefined
        if(String(workspace.ownerId) === String(userObjectId)) role = "owner";
        else{
            const member = workspace.members?.find((m)=> String(m.userId) === String(userObjectId))
            role = member?.role;
        }
        if(!role) throw new AppError('role not found', 404);
        authorizeTask(task, userId, role,'read')
        return {task, role}
    }
    catch(error){
        if (error instanceof AppError) throw error;
        throw new AppError('Something went wrong', 500)
    }
}
export async function loadTaskAccessContext({taskId, userId}: {taskId: string, userId: string})  {
    if (taskId !== undefined) {
        if(!validateObjectId(taskId, 'taskId')) {
            throw new AppError(`Unknown task taskId ${taskId}`, 400)
        }
    }

    if (userId !== undefined) {
        if (!validateObjectId(userId, 'userId')) {
            throw new AppError(`Unknown task userId: ${userId}`, 400);
        }
    }

    const taskObjectId = new Types.ObjectId(taskId);
    const userObjectId = new Types.ObjectId(userId);

    const task = await TaskModel.findById(taskObjectId)
    if(!task) throw new AppError('task not found', 404);
    // if(projectId !== String(task.projectId)) throw new AppError('projectId does not equal to real task project id', 404);
    const project = await ProjectModel.findById(task.projectId)
    if(!project) throw new AppError('project not found', 404);
    const workspace = await WorkspaceModel.findById(project.workspaceId)
    if(!workspace) throw new AppError('workspace not found', 404);
    let role: "owner" | "manager" | "member" | undefined
    if(String(workspace.ownerId) === String(userObjectId)) role = "owner";
    else{
        const member = workspace.members?.find((m)=> String(m.userId) === String(userObjectId))
        role = member?.role;
    }
    if(!role) throw new AppError('role not found', 403);
    return {task, project, workspace, role, userObjectId }
}
export async function updateTask({taskId, userId, data: {title, description, projectId, status, priority, deadline, assigneeId, checklist, messages}} : {taskId: string, userId: string, data: {description?: string, checklist?: Array<{ title: string; completed: boolean }>,messages?: Array<{ text: string; authorId: string | Types.ObjectId }>, title?: string , projectId: string, status?:Task['status'], priority?: Task['priority'], assigneeId?: string, deadline?: Date | string | null}})  {
    try{

        if (projectId) {
            if(!validateObjectId(projectId, 'projectId')){
                throw new AppError(`Unknown task projectId: ${projectId}`, 400);
            }
        }

        if (status !== undefined) {
            if (!isTaskStatus(status)) {
                throw new AppError(`Unknown task status: ${status}`, 400);
            }
        }

        if (priority !== undefined) {
            if (!isTaskPriority(priority)) {
                throw new AppError(`Unknown task priority: ${priority}`, 400);
            }
        }
        if(assigneeId !== undefined) {
            if(!validateObjectId(assigneeId, 'assigneeId')){
                throw new AppError(`Unknown assignee id: ${assigneeId}`, 400);
            }
        }

        const {task, role, userObjectId } = await loadTaskAccessContext({taskId, userId})
        authorizeTask(task, userId, role,'update')
        if (title !== undefined) {
            const oldValue = task.title;
            const newValue = title;

            if (oldValue !== newValue) {
                task.changeHistory.push({changedBy: userObjectId, field: "title", oldValue, newValue});
                task.title = newValue;
            }
        }
        if (description !== undefined) {
            const oldValue = task.description;
            const newValue = description;

            if (oldValue !== newValue) {
                task.changeHistory.push({
                    changedBy: userObjectId,
                    field: "description",
                    oldValue,
                    newValue,
                });
                task.description = newValue;
            }
        }
        if (assigneeId !== undefined) {
            const oldValue = String(task.owner.assigneeId);
            let newValue = assigneeId;

            if (oldValue !== newValue) {
                task.changeHistory.push({
                    changedBy: userObjectId,
                    field: "owner.assigneeId",
                    oldValue,
                    newValue,
                });
                task.owner.assigneeId = new Types.ObjectId(newValue);
            }
        }
        if (checklist !== undefined) {
            const oldChecklist = task.checklist.map((item) => ({
                title: item.title,
                completed: Boolean(item.completed),
            }));
            const newChecklist = checklist.map((item) => ({
                title: item.title,
                completed: Boolean(item.completed),
            }));

            const isChecklistChanged =
                JSON.stringify(oldChecklist) !== JSON.stringify(newChecklist);

            if (isChecklistChanged) {
                task.changeHistory.push({
                    changedBy: userObjectId,
                    field: "checklist",
                    oldValue: task.checklist,
                    newValue: newChecklist,
                });
                task.checklist = newChecklist;
            }
        }
        if (messages !== undefined ) {
            for (const msg of messages) {
                if (!validateObjectId(String(msg.authorId), "message.authorId")) {
                    throw new AppError(`Invalid authorId: ${String(msg.authorId)}`, 400);
                }
            }
            const oldMessages = task.messages.map((msg) => ({
                text: msg.text,
                authorId: String(msg.authorId),
            }));
            const newMessages = messages.map((msg) => ({
                text: msg.text,
                authorId: String(msg.authorId),
            }));

            if (JSON.stringify(oldMessages) !== JSON.stringify(newMessages)) {
                const preparedMessages = messages.map((msg) => ({
                    text: msg.text,
                    authorId: new Types.ObjectId(String(msg.authorId)),
                }));

                task.changeHistory.push({
                    changedBy: userObjectId,
                    field: "messages",
                    oldValue: task.messages,
                    newValue: preparedMessages,
                });

                task.messages = preparedMessages;
            }
        }
        if (status !== undefined) {
            const oldValue = task.status;
            const newValue = status;

            if (oldValue !== newValue) {
                task.changeHistory.push({
                    changedBy: userObjectId,
                    field: "status",
                    oldValue,
                    newValue,
                });
                task.status = newValue;
            }
        }
        if (priority !== undefined) {
            const oldValue = task.priority;
            const newValue = priority;

            if (oldValue !== newValue) {
                task.changeHistory.push({
                    changedBy: userObjectId,
                    field: "priority",
                    oldValue,
                    newValue,
                });
                task.priority = newValue;
            }
        }
        if (deadline !== undefined) {
            const nextDate = deadline ? new Date(deadline) : undefined;

            if (nextDate && Number.isNaN(nextDate.getTime())) {
                throw new AppError(`Invalid deadline: ${deadline}`, 400);
            }

            const prevTime = task.deadline ? new Date(task.deadline).getTime() : null;
            const nextTime = nextDate ? nextDate.getTime() : null;

            if (prevTime !== nextTime) {
                task.changeHistory.push({
                    changedBy: userObjectId,
                    field: "deadline",
                    oldValue: task.deadline,
                    newValue: nextDate,
                });
                task.deadline = nextDate;
            }
        }

        await task.save()
        return {task}
    }
    catch(error){
        if (error instanceof AppError) throw error;
        throw new AppError('Something went wrong', 500)
    }
}

export async function deleteTaskById({taskId, userId}: {taskId: string, userId: string})  {
    try{
        const {task, role } = await loadTaskAccessContext({taskId, userId})
        authorizeTask(task, userId, role,'delete')
        await task.deleteOne()
        return {deletedTaskId: task.id }
    }
    catch(error){
        if (error instanceof AppError) throw error;
        throw new AppError('Something went wrong', 500)
    }
}
