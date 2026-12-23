import {Types} from 'mongoose';
export type WorkspaceRole = 'owner' | 'manager' | 'member';
export interface User {
    id?: string;
    email: string;
    name: string;
    passwordHash: string;
    refreshToken: { token: string, lastUsedAt: Date }[];
    createdAt?: Date;
    updatedAt?: Date;
}
export interface Workspace {
    id?: string;
    description:string;
    name: string;
    ownerId: Types.ObjectId;
    members: WorkspaceMember[];
    createdAt?: Date;
    updatedAt?: Date;
}
export interface WorkspaceMember {
    userId: Types.ObjectId;
    role: WorkspaceRole;
}
export interface Client {
    id?: string;
    email: string;
    passwordHash: string;
    contact:string;
    status:'active' | 'inactive';
    workspaceId:Types.ObjectId;
    name: string;
    companyName:string;
    createdAt?: Date;
    updatedAt?: Date;
}
export interface Project {
    id?: Types.ObjectId;
    name: string;
    budget: number ;
    currency: 'USD' | 'EUR' | 'UAH';
    status: 'completed' | 'active' | 'archived' | 'declined';
    workspaceId:Types.ObjectId;
    clientsIds:Types.ObjectId[];
    team:Types.ObjectId[];
    createdAt?: Date;
    updatedAt?: Date;

}
export interface Task {
    id?: string;
    title:string;
    description:string;
    projectId:Types.ObjectId;
    status: 'active' | 'completed' | 'archived' | 'declined';
    priority:'high' | 'medium' | 'low';
    deadline?:Date | undefined;
    owner:{createdBy:Types.ObjectId, assigneeId:Types.ObjectId};
    checklist:CheckList[];
    messages: TaskMessage[];
    changeHistory: TaskChangeItem[];
    createdAt?: Date;
    updatedAt?: Date;
}
export interface CheckList {
    id?: string;
    title: string;
    completed: boolean;
}
export interface TaskMessage{
    id?: string;
    authorId: Types.ObjectId;
    text: string;
    createdAt?: Date;
}
export interface TaskChangeItem {
    id?: string;
    field: string;
    oldValue: unknown;
    newValue: unknown;
    changedBy: Types.ObjectId;
    changedAt?: Date;
}