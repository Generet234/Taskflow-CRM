import mongoose from "mongoose";
import {Task} from '../types/models.types'
const TaskSchemaOwner = new mongoose.Schema({
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    assigneeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
}, { _id: false })

const TaskSchemaCheckList = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    completed: {
        type: Boolean,
        required: true,
    },
})

const TaskSchemaMessage = new mongoose.Schema({
    text: {
        type: String,
        required: true
    },
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
}, { timestamps: true })

const TaskSchemaChangeItem = new mongoose.Schema({
    changedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    field: {
        type: String,
        required: true
    },
    oldValue: {
        type: mongoose.Schema.Types.Mixed,
        required: false,
    },
    newValue: {
        type: mongoose.Schema.Types.Mixed,
        required: false,
    }
}, {timestamps: true})

const TaskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: false,
    },
    projectId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Project',
    },
    status: {
        type: String,
        enum: ['active' , 'completed' , 'archived' , 'declined'],
        default: 'active',
        required: false,
    },
    priority: {
        type: String,
        enum: ['high' , 'medium' , 'low'],
        default: 'medium',
        required: false
    },
    deadline: {
        type: Date,
        required: false,
    },
    owner: {
        type:TaskSchemaOwner,
        required: true,
    },
    checklist: {
        type: [TaskSchemaCheckList],
        default: []
    },
    messages: {
        type: [TaskSchemaMessage],
        default: []
    },
    changeHistory: {
        type: [TaskSchemaChangeItem],
        default: []
    }

}, { timestamps: true })

export const TaskModel = mongoose.model<Task>("Task", TaskSchema);
