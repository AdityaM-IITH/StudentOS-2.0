import mongoose, { Schema, Document } from 'mongoose';

export interface IGitHubStats extends Document {
    userId?: mongoose.Types.ObjectId;
    username: string;
    publicRepos: number;
    followers: number;
    following: number;
    totalStars: number;
    totalForks: number;
    totalCommits: number;
    streak: number;
    topLanguages: Record<string, number>;
    avatarUrl: string;
    bio: string;
    lastFetched: Date;
}

const GitHubStatsSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    username: { type: String, required: true, unique: true },
    publicRepos: { type: Number, default: 0 },
    followers: { type: Number, default: 0 },
    following: { type: Number, default: 0 },
    totalStars: { type: Number, default: 0 },
    totalForks: { type: Number, default: 0 },
    totalCommits: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    topLanguages: { type: Schema.Types.Mixed, default: {} },
    avatarUrl: { type: String, default: '' },
    bio: { type: String, default: '' },
    lastFetched: { type: Date, default: Date.now },
}, { timestamps: true, strict: false });

export const GitHubStats = mongoose.model<IGitHubStats>('GitHubStats', GitHubStatsSchema);
