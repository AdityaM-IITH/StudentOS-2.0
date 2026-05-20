import { Request, Response } from 'express';
import { redis } from '../cache/redis';
import {
    fetchLeetCodeContestHistory,
    fetchLeetCodeHeatmap,
    fetchCodeforcesContestHistory,
    fetchCodeforcesHeatmap,
    fetchGitHubHeatmap,
} from '../services/fetchChartData';

export const getContestHistory = async (req: Request, res: Response) => {
    const platform = req.params.platform as string;
    const username = req.params.username as string;
    const cacheKey = `contest:${platform}:${username}`;

    try {
        const cached = await redis.get(cacheKey);
        if (cached) {
            return res.status(200).json({ source: 'cache', data: JSON.parse(cached) });
        }

        let data: any[] = [];
        if (platform === 'leetcode') {
            data = await fetchLeetCodeContestHistory(username);
        } else if (platform === 'codeforces') {
            data = await fetchCodeforcesContestHistory(username);
        }

        return res.status(200).json({ source: 'fresh', data });
    } catch (error) {
        console.error('Contest history error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getHeatmap = async (req: Request, res: Response) => {
    const platform = req.params.platform as string;
    const username = req.params.username as string;
    const cacheKey = `heatmap:${platform}:${username}`;

    try {
        const cached = await redis.get(cacheKey);
        if (cached) {
            return res.status(200).json({ source: 'cache', data: JSON.parse(cached) });
        }

        let data: Record<string, number> = {};
        if (platform === 'leetcode') {
            data = await fetchLeetCodeHeatmap(username);
        } else if (platform === 'codeforces') {
            data = await fetchCodeforcesHeatmap(username);
        } else if (platform === 'github') {
            data = await fetchGitHubHeatmap(username);
        }

        return res.status(200).json({ source: 'fresh', data });
    } catch (error) {
        console.error('Heatmap error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
