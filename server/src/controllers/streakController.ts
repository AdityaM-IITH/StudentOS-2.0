import { Request, Response } from 'express';
import { redis } from '../cache/redis';
import {
    fetchLeetCodeHeatmap,
    fetchCodeforcesHeatmap,
    fetchGitHubHeatmap,
} from '../services/fetchChartData';

interface StreakResult {
    currentStreak: number;
    longestStreak: number;
    totalActiveDays: number;
    activeToday: boolean;
    platformBreakdown: {
        leetcode: number;
        codeforces: number;
        github: number;
    };
    combinedHeatmap: Record<string, { total: number; leetcode: number; codeforces: number; github: number }>;
}

const computeStreak = (heatmap: Record<string, number>): { current: number; longest: number; activeToday: boolean } => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check backwards from today
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let activeToday = false;

    // Get sorted dates for longest streak calculation
    const allDates: string[] = [];
    for (let i = 364; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        allDates.push(d.toISOString().split('T')[0]);
    }

    // Calculate longest streak
    for (const date of allDates) {
        if (heatmap[date] && heatmap[date] > 0) {
            tempStreak++;
            longestStreak = Math.max(longestStreak, tempStreak);
        } else {
            tempStreak = 0;
        }
    }

    // Calculate current streak (going backwards from today)
    const todayStr = today.toISOString().split('T')[0];
    activeToday = (heatmap[todayStr] || 0) > 0;

    // Start from today (or yesterday if not active today)
    let checkDate = new Date(today);
    if (!activeToday) {
        checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
        const dateStr = checkDate.toISOString().split('T')[0];
        if (heatmap[dateStr] && heatmap[dateStr] > 0) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            break;
        }
    }

    return { current: currentStreak, longest: longestStreak, activeToday };
};

export const getUnifiedStreak = async (req: Request, res: Response) => {
    const lcUsername = req.query.lc as string | undefined;
    const cfUsername = req.query.cf as string | undefined;
    const ghUsername = req.query.gh as string | undefined;

    const cacheKey = `streak:${lcUsername || 'none'}:${cfUsername || 'none'}:${ghUsername || 'none'}`;

    try {
        // Check cache
        const cached = await redis.get(cacheKey);
        if (cached) {
            return res.status(200).json({ source: 'cache', data: JSON.parse(cached) });
        }

        // Fetch all heatmaps in parallel
        const [lcHeatmap, cfHeatmap, ghHeatmap] = await Promise.all([
            lcUsername ? fetchLeetCodeHeatmap(lcUsername) : Promise.resolve({}),
            cfUsername ? fetchCodeforcesHeatmap(cfUsername) : Promise.resolve({}),
            ghUsername ? fetchGitHubHeatmap(ghUsername) : Promise.resolve({}),
        ]);

        // Merge into combined heatmap
        const combinedHeatmap: Record<string, { total: number; leetcode: number; codeforces: number; github: number }> = {};
        const mergedFlat: Record<string, number> = {};

        const allDates = new Set([
            ...Object.keys(lcHeatmap),
            ...Object.keys(cfHeatmap),
            ...Object.keys(ghHeatmap),
        ]);

        let lcTotal = 0, cfTotal = 0, ghTotal = 0;

        for (const date of allDates) {
            const lc = (lcHeatmap as Record<string, number>)[date] || 0;
            const cf = (cfHeatmap as Record<string, number>)[date] || 0;
            const gh = (ghHeatmap as Record<string, number>)[date] || 0;
            const total = lc + cf + gh;

            combinedHeatmap[date] = { total, leetcode: lc, codeforces: cf, github: gh };
            mergedFlat[date] = total;

            lcTotal += lc;
            cfTotal += cf;
            ghTotal += gh;
        }

        const { current, longest, activeToday } = computeStreak(mergedFlat);

        const result: StreakResult = {
            currentStreak: current,
            longestStreak: longest,
            totalActiveDays: Object.values(mergedFlat).filter((v) => v > 0).length,
            activeToday,
            platformBreakdown: {
                leetcode: lcTotal,
                codeforces: cfTotal,
                github: ghTotal,
            },
            combinedHeatmap,
        };

        // Cache for 30 min
        await redis.set(cacheKey, JSON.stringify(result), 'EX', 1800);

        return res.status(200).json({ source: 'fresh', data: result });
    } catch (error) {
        console.error('Unified streak error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
