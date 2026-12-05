import mongoose from "mongoose";
import {Workspace} from '../types/models.types'
const WorkspaceSchemaMember = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    role: {
        type: String,
        enum: ['owner', 'manager', 'member'],
        required: true,
    },
}, { _id: false })

const WorkspaceSchema = new mongoose.Schema({
    description: {
        type: String,
        required: false,
    },
    name: {
        type: String,
        required: true,
    },
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    members: {
        type: [WorkspaceSchemaMember],
        default: []
    }
}, { timestamps: true })
export const WorkspaceModel = mongoose.model<Workspace>("Workspace", WorkspaceSchema);