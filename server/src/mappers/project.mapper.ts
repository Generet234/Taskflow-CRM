import { Types } from 'mongoose';
import { Project } from '../types/models.types';

type ProjectSource = Partial<Project> & {
    _id?: Types.ObjectId | string;
    id?: Types.ObjectId | string;
};

export function toProjectResponse(project: ProjectSource) {
    const rawId = project._id ?? project.id;

    return {
        id: rawId ? rawId.toString() : undefined,
        name: project.name,
        budget: project.budget,
        currency: project.currency,
        status: project.status,
        workspaceId: project.workspaceId?.toString(),
        clientsIds: (project.clientsIds ?? []).map((item) => item.toString()),
        team: (project.team ?? []).map((item) => item.toString()),
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
    };
}
