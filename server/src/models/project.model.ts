import mongoose from "mongoose";
import {Project} from '../types/models.types'

const ProjectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    budget: {
        type: Number,
        required: true,
    },
    workspaceId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Workspace',
    },
    currency: {
        type: String,
        enum: ['USD' , 'EUR' , 'UAH'],
        required: true
    },
    status: {
        type: String,
        enum: ['completed' , 'active' , 'archived', 'declined'],
        required: true
    },
    clientsIds: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Client',
        },
    ],
    team: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    ],

}, { timestamps: true})

export const ProjectModel = mongoose.model<Project>("Project", ProjectSchema);
