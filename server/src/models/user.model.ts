import mongoose from "mongoose";
import {User} from '../types/models.types'

const TokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
    },
    lastUsedAt:{
        type: Date,
        required: true,
    }
})

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    passwordHash: {
        type: String,
        required: true,
        select: false,
    },
    refreshToken: {
        type: [TokenSchema],
        default: [],
    }
}, { timestamps: true })

export const UserModel = mongoose.model<User>("User", UserSchema);
