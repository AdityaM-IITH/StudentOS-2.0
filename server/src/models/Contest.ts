import mongoose, { Schema, Document } from 'mongoose';

export interface IContest extends Document {
    platform: string;
    contestName: string;
    url: string;
    startTime: Date;
    endTime: Date;
    durationSeconds: number;
}

const ContestSchema: Schema = new Schema({
    platform: { type: String, required: true, index: true },
    contestName: { type: String, required: true },
    url: { type: String, required: true, unique: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    durationSeconds: { type: Number, required: true }
}, { timestamps: true });

export const Contest = mongoose.model<IContest>('Contest', ContestSchema);
