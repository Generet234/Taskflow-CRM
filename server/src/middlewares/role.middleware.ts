import { NextFunction, Request, Response } from "express";
import { AppError } from "./error.middleware";
import { Types } from "mongoose";
import { WorkspaceModel } from "../models/workspace.model";

export type WorkspaceRole = 'owner' | 'manager' | 'member';

export function roleMiddleware(...allowedRoles: WorkspaceRole[]) {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id;
            if (!userId) return next(new AppError('Unauthorized', 401));

            const workspaceId =
                (req.params.workspaceId as string | undefined) ||
                (req.body?.workspaceId as string | undefined) ||
                (req.query?.workspaceId as string | undefined);

            if (!workspaceId || !Types.ObjectId.isValid(workspaceId)) {
                return next(new AppError('Invalid workspaceId', 400));
            }

            const workspace = await WorkspaceModel.findById(workspaceId).lean();
            if (!workspace) {
                return next(new AppError('Workspace not found', 404));
            }

            const member = workspace.members?.find(
                (m: { userId: Types.ObjectId | string; role: WorkspaceRole }) =>
                    m.userId.toString() === userId
            );
            if (!member) {
                return next(new AppError('Forbidden: not a workspace member', 403));
            }
            if (allowedRoles.length > 0 && !allowedRoles.includes(member.role)) {
                return next(new AppError('Forbidden: insufficient permissions', 403));
            }

            (req as Request & { workspaceRole?: WorkspaceRole }).workspaceRole = member.role;
            return next();
        } catch (err) {
            if (err instanceof AppError) {
                return next(err);
            }
            return next(new AppError('Something went wrong', 500));
        }
    };
}
