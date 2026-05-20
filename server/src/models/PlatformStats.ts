import mongoose, { Schema, Document } from 'mongoose';

export interface IPlatformStats extends Document {
    userId?: mongoose.Types.ObjectId;
    platform: 'leetcode' | 'codeforces' | 'codechef';
    username: string;
    rating: number;
    ranking: any;
    solvedCount: number;
    maxRating?: number;
    maxRank?: string;
    problemBreakdown?: { easy: number; medium: number; hard: number };
    lastFetched: Date;
}

const PlatformStatsSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    platform: { type: String, enum: ['leetcode', 'codeforces', 'codechef'], required: true },
    username: { type: String, required: true },
    rating: { type: Number, default: 0 },
    ranking: { type: Schema.Types.Mixed, default: 0 },
    solvedCount: { type: Number, default: 0 },
    maxRating: { type: Number, default: 0 },
    maxRank: { type: String, default: '' },
    problemBreakdown: {
        easy: { type: Number, default: 0 },
        medium: { type: Number, default: 0 },
        hard: { type: Number, default: 0 },
    },
    lastFetched: { type: Date, default: Date.now },
}, { timestamps: true, strict: false });

PlatformStatsSchema.index({ platform: 1, username: 1 }, { unique: true });

export const PlatformStats = mongoose.model<IPlatformStats>('PlatformStats', PlatformStatsSchema);
