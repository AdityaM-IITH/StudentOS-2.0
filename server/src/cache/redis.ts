import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

let redis: Redis;

try {
    redis = new Redis(redisUrl, {
        maxRetriesPerRequest: null,
        retryStrategy: (times) => {
            if (times > 3) {
                console.warn('Redis: Max retries reached, giving up reconnection.');
                return null; // Stop retrying
            }
            return Math.min(times * 200, 2000);
        },
        lazyConnect: true,
    });

    redis.on('connect', () => {
        console.log('✅ Redis client connected');
    });

    redis.on('error', (err) => {
        console.error('Redis Client Error:', err.message);
    });

    // Attempt to connect but don't crash the server if it fails
    redis.connect().catch((err) => {
        console.warn('⚠️ Redis connection failed, caching will be disabled:', err.message);
    });
} catch (err) {
    console.warn('⚠️ Redis initialization failed, creating a stub.');
    redis = new Redis({ lazyConnect: true, maxRetriesPerRequest: null });
}

export { redis };
