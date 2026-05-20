import { Request, Response } from 'express';
import { redis } from '../cache/redis';

interface ActivityItem {
    platform: 'leetcode' | 'codeforces' | 'github';
    type: string;
    title: string;
    detail: string;
    date: string;
    timestamp: number;
}

// Fetch recent LeetCode submissions
const fetchLCActivity = async (username: string): Promise<ActivityItem[]> => {
    try {
        const query = `
            query recentSubmissions($username: String!, $limit: Int!) {
                recentAcSubmissionList(username: $username, limit: $limit) {
                    title
                    timestamp
                    statusDisplay
                    lang
                }
            }
        `;
        const response = await fetch('https://leetcode.com/graphql', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, variables: { username, limit: 15 } }),
        });
        const json = await response.json();
        const submissions = json?.data?.recentAcSubmissionList || [];

        return submissions.map((s: any) => ({
            platform: 'leetcode',
            type: 'submission',
            title: s.title,
            detail: `Solved in ${s.lang}`,
            date: new Date(parseInt(s.timestamp) * 1000).toISOString(),
            timestamp: parseInt(s.timestamp) * 1000,
        }));
    } catch (err) {
        console.error('LC activity error:', (err as Error).message);
        return [];
    }
};

// Fetch recent Codeforces submissions + contest participations
const fetchCFActivity = async (username: string): Promise<ActivityItem[]> => {
    try {
        const items: ActivityItem[] = [];

        // Recent submissions (accepted only)
        const subResp = await fetch(`https://codeforces.com/api/user.status?handle=${username}&from=1&count=30`);
        const subJson = await subResp.json();
        if (subJson.status === 'OK') {
            const accepted = subJson.result
                .filter((s: any) => s.verdict === 'OK')
                .slice(0, 15);
            for (const s of accepted) {
                items.push({
                    platform: 'codeforces',
                    type: 'submission',
                    title: `${s.problem.index}. ${s.problem.name}`,
                    detail: `Rating: ${s.problem.rating || '?'} · ${s.programmingLanguage}`,
                    date: new Date(s.creationTimeSeconds * 1000).toISOString(),
                    timestamp: s.creationTimeSeconds * 1000,
                });
            }
        }

        // Recent contests
        const ratingResp = await fetch(`https://codeforces.com/api/user.rating?handle=${username}`);
        const ratingJson = await ratingResp.json();
        if (ratingJson.status === 'OK') {
            const recent = ratingJson.result.slice(-5).reverse();
            for (const r of recent) {
                const delta = r.newRating - r.oldRating;
                items.push({
                    platform: 'codeforces',
                    type: 'contest',
                    title: r.contestName,
                    detail: `Rank #${r.rank} · ${delta >= 0 ? '+' : ''}${delta} rating`,
                    date: new Date(r.ratingUpdateTimeSeconds * 1000).toISOString(),
                    timestamp: r.ratingUpdateTimeSeconds * 1000,
                });
            }
        }

        return items;
    } catch (err) {
        console.error('CF activity error:', (err as Error).message);
        return [];
    }
};

// Fetch recent GitHub events
const fetchGHActivity = async (username: string): Promise<ActivityItem[]> => {
    try {
        const response = await fetch(`https://api.github.com/users/${username}/events/public?per_page=30`, {
            headers: { 'Accept': 'application/vnd.github.v3+json' },
        });
        if (!response.ok) return [];

        const events = await response.json();
        const items: ActivityItem[] = [];

        for (const event of events) {
            const ts = new Date(event.created_at).getTime();

            if (event.type === 'PushEvent') {
                const commits = event.payload.commits || [];
                items.push({
                    platform: 'github',
                    type: 'push',
                    title: `Pushed ${commits.length} commit${commits.length > 1 ? 's' : ''} to ${event.repo.name.split('/')[1]}`,
                    detail: commits[0]?.message?.split('\n')[0] || '',
                    date: event.created_at,
                    timestamp: ts,
                });
            } else if (event.type === 'CreateEvent' && event.payload.ref_type === 'repository') {
                items.push({
                    platform: 'github',
                    type: 'create',
                    title: `Created repository ${event.repo.name.split('/')[1]}`,
                    detail: event.payload.description || 'New repository',
                    date: event.created_at,
                    timestamp: ts,
                });
            } else if (event.type === 'PullRequestEvent') {
                items.push({
                    platform: 'github',
                    type: 'pr',
                    title: `${event.payload.action} PR: ${event.payload.pull_request?.title || ''}`,
                    detail: event.repo.name.split('/')[1],
                    date: event.created_at,
                    timestamp: ts,
                });
            } else if (event.type === 'IssuesEvent') {
                items.push({
                    platform: 'github',
                    type: 'issue',
                    title: `${event.payload.action} issue: ${event.payload.issue?.title || ''}`,
                    detail: event.repo.name.split('/')[1],
                    date: event.created_at,
                    timestamp: ts,
                });
            }
        }

        return items.slice(0, 15);
    } catch (err) {
        console.error('GH activity error:', (err as Error).message);
        return [];
    }
};

export const getUnifiedFeed = async (req: Request, res: Response) => {
    const lcUsername = req.query.lc as string | undefined;
    const cfUsername = req.query.cf as string | undefined;
    const ghUsername = req.query.gh as string | undefined;

    const cacheKey = `feed:${lcUsername || 'x'}:${cfUsername || 'x'}:${ghUsername || 'x'}`;

    try {
        const cached = await redis.get(cacheKey);
        if (cached) {
            return res.status(200).json({ source: 'cache', data: JSON.parse(cached) });
        }

        const [lcItems, cfItems, ghItems] = await Promise.all([
            lcUsername ? fetchLCActivity(lcUsername) : Promise.resolve([]),
            cfUsername ? fetchCFActivity(cfUsername) : Promise.resolve([]),
            ghUsername ? fetchGHActivity(ghUsername) : Promise.resolve([]),
        ]);

        // Merge and sort by timestamp descending
        const feed = [...lcItems, ...cfItems, ...ghItems]
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, 30);

        await redis.set(cacheKey, JSON.stringify(feed), 'EX', 900); // 15 min cache

        return res.status(200).json({ source: 'fresh', data: feed });
    } catch (error) {
        console.error('Unified feed error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
