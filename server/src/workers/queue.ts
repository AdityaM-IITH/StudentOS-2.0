import { Queue, Worker, Job } from 'bullmq';
import { redis } from '../cache/redis';
import { fetchLeetCodeStats, fetchCodeforcesStats, fetchGitHubStats } from '../services/fetchStats';

let statsQueue: Queue;
let statsWorker: Worker;

try {
    statsQueue = new Queue('stats-update-queue', {
        connection: redis,
    });

    statsWorker = new Worker(
        'stats-update-queue',
        async (job: Job) => {
            const { platform, data } = job.data;
            console.log(`🔄 Processing job: ${platform} for ${data.username}`);

            switch (platform) {
                case 'leetcode':
                    await fetchLeetCodeStats(data.username);
                    break;
                case 'codeforces':
                    await fetchCodeforcesStats(data.username);
                    break;
                case 'github':
                    await fetchGitHubStats(data.username);
                    break;
                default:
                    console.warn(`Unknown platform: ${platform}`);
            }
        },
        { connection: redis }
    );

    statsWorker.on('completed', (job) => {
        console.log(`✅ Job ${job.id} completed!`);
    });

    statsWorker.on('failed', (job, err) => {
        console.error(`❌ Job ${job?.id} failed: ${err.message}`);
    });
} catch (err) {
    console.warn('⚠️ BullMQ initialization failed:', (err as Error).message);
}

export const addStatsUpdateJob = async (userId: string, platform: string, data: any) => {
    try {
        if (statsQueue) {
            await statsQueue.add('update-stats', { userId, platform, data }, {
                attempts: 3,
                backoff: { type: 'exponential', delay: 1000 },
            });
        }
    } catch (err) {
        console.warn('Could not add job to queue:', (err as Error).message);
    }
};

export { statsQueue };
