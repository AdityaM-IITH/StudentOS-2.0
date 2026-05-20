import { Request, Response } from 'express';
import { redis } from '../cache/redis';
import { PlatformStats } from '../models/PlatformStats';
import { GitHubStats } from '../models/GitHubStats';
import { addStatsUpdateJob } from '../workers/queue';
import { fetchLeetCodeStats, fetchCodeforcesStats, fetchGitHubStats as fetchGH } from '../services/fetchStats';

export const getPlatformStats = async (req: Request, res: Response) => {
    const platform = req.params.platform as string;
    const username = req.params.username as string;
    const cacheKey = `stats:${platform}:${username}`;

    try {
        // 1. Try Redis cache first
        const cachedData = await redis.get(cacheKey);
        if (cachedData) {
            return res.status(200).json({ source: 'cache', data: JSON.parse(cachedData) });
        }

        // 2. Try MongoDB
        // @ts-ignore
        const dbData = await PlatformStats.findOne({ platform, username });
        if (dbData) {
            await redis.set(cacheKey, JSON.stringify(dbData), 'EX', 3600);
            // Trigger background refresh
            // @ts-ignore
            await addStatsUpdateJob(req.userId, platform, { username });
            return res.status(200).json({ source: 'database', data: dbData });
        }

        // 3. Nothing cached — fetch directly and return
        let freshData = null;
        if (platform === 'leetcode') {
            freshData = await fetchLeetCodeStats(username);
        } else if (platform === 'codeforces') {
            freshData = await fetchCodeforcesStats(username);
        }

        if (freshData) {
            return res.status(200).json({ source: 'fresh', data: freshData });
        }

        return res.status(404).json({ message: `No stats found for ${username} on ${platform}` });
    } catch (error) {
        console.error('Error fetching platform stats:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getGitHubStats = async (req: Request, res: Response) => {
    const username = req.params.username as string;
    const cacheKey = `stats:github:${username}`;

    try {
        // 1. Try Redis cache first
        const cachedData = await redis.get(cacheKey);
        if (cachedData) {
            return res.status(200).json({ source: 'cache', data: JSON.parse(cachedData) });
        }

        // 2. Try MongoDB
        const dbData = await GitHubStats.findOne({ username });
        if (dbData) {
            await redis.set(cacheKey, JSON.stringify(dbData), 'EX', 3600);
            // @ts-ignore
            await addStatsUpdateJob(req.userId, 'github', { username });
            return res.status(200).json({ source: 'database', data: dbData });
        }

        // 3. Nothing cached — fetch directly and return
        const freshData = await fetchGH(username);
        if (freshData) {
            return res.status(200).json({ source: 'fresh', data: freshData });
        }

        return res.status(404).json({ message: `No GitHub stats found for ${username}` });
    } catch (error) {
        console.error('Error fetching GitHub stats:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
