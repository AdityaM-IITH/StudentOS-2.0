import { redis } from '../cache/redis';

// ─── LeetCode Contest Rating History ─────────────────────
export const fetchLeetCodeContestHistory = async (username: string) => {
    try {
        const query = `
            query userContestRankingInfo($username: String!) {
                userContestRankingHistory(username: $username) {
                    attended
                    rating
                    ranking
                    contest {
                        title
                        startTime
                    }
                }
            }
        `;

        const response = await fetch('https://leetcode.com/graphql', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, variables: { username } }),
        });

        const json = await response.json();
        const history = json?.data?.userContestRankingHistory || [];

        // Filter only attended contests
        const attended = history
            .filter((h: any) => h.attended)
            .map((h: any) => ({
                contestTitle: h.contest.title,
                rating: Math.round(h.rating),
                ranking: h.ranking,
                date: new Date(h.contest.startTime * 1000).toISOString().split('T')[0],
            }));

        await redis.set(`contest:leetcode:${username}`, JSON.stringify(attended), 'EX', 3600);
        return attended;
    } catch (err) {
        console.error('LeetCode contest history error:', (err as Error).message);
        return [];
    }
};

// ─── LeetCode Submission Calendar (Heatmap) ──────────────
export const fetchLeetCodeHeatmap = async (username: string) => {
    try {
        const query = `
            query userProfileCalendar($username: String!) {
                matchedUser(username: $username) {
                    userCalendar {
                        submissionCalendar
                    }
                }
            }
        `;

        const response = await fetch('https://leetcode.com/graphql', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, variables: { username } }),
        });

        const json = await response.json();
        const calendarStr = json?.data?.matchedUser?.userCalendar?.submissionCalendar;

        if (!calendarStr) return {};

        // It's a JSON string of { "timestamp": count }
        const calendar = JSON.parse(calendarStr);

        // Convert to { "YYYY-MM-DD": count }
        const heatmap: Record<string, number> = {};
        for (const [ts, count] of Object.entries(calendar)) {
            const date = new Date(parseInt(ts) * 1000).toISOString().split('T')[0];
            heatmap[date] = count as number;
        }

        await redis.set(`heatmap:leetcode:${username}`, JSON.stringify(heatmap), 'EX', 3600);
        return heatmap;
    } catch (err) {
        console.error('LeetCode heatmap error:', (err as Error).message);
        return {};
    }
};

// ─── Codeforces Contest Rating History ───────────────────
export const fetchCodeforcesContestHistory = async (username: string) => {
    try {
        const response = await fetch(`https://codeforces.com/api/user.rating?handle=${username}`);
        const json = await response.json();

        if (json.status !== 'OK') return [];

        const history = json.result.map((r: any) => ({
            contestTitle: r.contestName,
            rating: r.newRating,
            oldRating: r.oldRating,
            ranking: r.rank,
            date: new Date(r.ratingUpdateTimeSeconds * 1000).toISOString().split('T')[0],
        }));

        await redis.set(`contest:codeforces:${username}`, JSON.stringify(history), 'EX', 3600);
        return history;
    } catch (err) {
        console.error('Codeforces contest history error:', (err as Error).message);
        return [];
    }
};

// ─── Codeforces Submission Heatmap ───────────────────────
export const fetchCodeforcesHeatmap = async (username: string) => {
    try {
        const response = await fetch(`https://codeforces.com/api/user.status?handle=${username}&from=1&count=10000`);
        const json = await response.json();

        if (json.status !== 'OK') return {};

        const heatmap: Record<string, number> = {};
        for (const sub of json.result) {
            const date = new Date(sub.creationTimeSeconds * 1000).toISOString().split('T')[0];
            heatmap[date] = (heatmap[date] || 0) + 1;
        }

        await redis.set(`heatmap:codeforces:${username}`, JSON.stringify(heatmap), 'EX', 3600);
        return heatmap;
    } catch (err) {
        console.error('Codeforces heatmap error:', (err as Error).message);
        return {};
    }
};

// ─── GitHub Contribution Heatmap ─────────────────────────
export const fetchGitHubHeatmap = async (username: string) => {
    try {
        // Use the GitHub contributions page scraping approach via a public proxy API
        const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`);
        
        if (!response.ok) {
            console.warn('GitHub heatmap API returned non-OK status');
            return {};
        }

        const json = await response.json();
        const contributions = json?.contributions || [];

        const heatmap: Record<string, number> = {};
        for (const day of contributions) {
            if (day.count > 0) {
                heatmap[day.date] = day.count;
            }
        }

        await redis.set(`heatmap:github:${username}`, JSON.stringify(heatmap), 'EX', 3600);
        return heatmap;
    } catch (err) {
        console.error('GitHub heatmap error:', (err as Error).message);
        return {};
    }
};
