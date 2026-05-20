import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    email: string;
    passwordHash: string;
    name: string;
    leetcodeUsername?: string;
    codeforcesUsername?: string;
    githubUsername?: string;
    friends: mongoose.Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema: Schema = new Schema({
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    leetcodeUsername: { type: String, default: '' },
    codeforcesUsername: { type: String, default: '' },
    githubUsername: { type: String, default: '' },
    friends: [{ type: Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

export const User = mongoose.model<IUser>('User', UserSchema);
