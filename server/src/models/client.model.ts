import mongoose from "mongoose";
import {Client} from '../types/models.types'

const ClientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    companyName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    passwordHash: {
        type: String,
        required: true,
    },
    contact: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['active' , 'inactive'],
        required: true,
    },
    workspaceId: {
        type:mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true,
    }

}, { timestamps: true})

export const ClientModel = mongoose.model<Client>("Client", ClientSchema);
