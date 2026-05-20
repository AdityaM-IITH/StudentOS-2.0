import { Request, Response } from 'express';
import { redis } from '../cache/redis';
import { Contest } from '../models/Contest';
import { statsQueue } from '../workers/queue';

export const getContests = async (req: Request, res: Response) => {
    const cacheKey = 'contests:upcoming';

    try {
        const cachedData = await redis.get(cacheKey);

        if (cachedData) {
            return res.status(200).json({ source: 'cache', data: JSON.parse(cachedData) });
        }

        const dbData = await Contest.find({ startTime: { $gte: new Date() } }).sort({ startTime: 1 });

        // Trigger global background job to fetch contests from clist.by
        await statsQueue.add('update-contests', {}, {
             attempts: 3,
        });

        if (dbData && dbData.length > 0) {
            // Cache for 12 hours
            await redis.set(cacheKey, JSON.stringify(dbData), 'EX', 12 * 3600);
            return res.status(200).json({ source: 'database', data: dbData });
        }

        return res.status(202).json({ message: 'Contests update in progress.' });
    } catch (error) {
        console.error('Error fetching contests:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
