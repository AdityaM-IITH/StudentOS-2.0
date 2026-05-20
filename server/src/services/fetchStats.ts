import { PlatformStats } from '../models/PlatformStats';
import { GitHubStats } from '../models/GitHubStats';
import { redis } from '../cache/redis';

// ─── LeetCode ────────────────────────────────────────────
export const fetchLeetCodeStats = async (username: string) => {
    try {
        const query = `
            query userProfile($username: String!) {
                matchedUser(username: $username) {
                    username
                    submitStatsGlobal {
                        acSubmissionNum {
                            difficulty
                            count
                        }
                    }
                    profile {
                        ranking
                        reputation
                        starRating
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
        const user = json?.data?.matchedUser;

        if (!user) {
            console.warn(`LeetCode user "${username}" not found.`);
            return null;
        }

        const submissions = user.submitStatsGlobal?.acSubmissionNum || [];
        const easy = submissions.find((s: any) => s.difficulty === 'Easy')?.count || 0;
        const medium = submissions.find((s: any) => s.difficulty === 'Medium')?.count || 0;
        const hard = submissions.find((s: any) => s.difficulty === 'Hard')?.count || 0;
        const totalSolved = submissions.find((s: any) => s.difficulty === 'All')?.count || 0;

        const stats = {
            platform: 'leetcode',
            username,
            rating: user.profile?.starRating || 0,
            ranking: user.profile?.ranking || 0,
            solvedCount: totalSolved,
            problemBreakdown: { easy, medium, hard },
            lastFetched: new Date(),
        };

        // Upsert into MongoDB
        await PlatformStats.findOneAndUpdate(
            { platform: 'leetcode', username },
            stats,
            { upsert: true, new: true }
        );

        // Cache in Redis (1 hour TTL)
        await redis.set(`stats:leetcode:${username}`, JSON.stringify(stats), 'EX', 3600);

        console.log(`✅ LeetCode stats fetched for ${username}: ${totalSolved} solved`);
        return stats;
    } catch (err) {
        console.error('LeetCode fetch error:', (err as Error).message);
        return null;
    }
};

// ─── Codeforces ──────────────────────────────────────────
export const fetchCodeforcesStats = async (username: string) => {
    try {
        const response = await fetch(`https://codeforces.com/api/user.info?handles=${username}`);
        const json = await response.json();

        if (json.status !== 'OK' || !json.result?.[0]) {
            console.warn(`Codeforces user "${username}" not found.`);
            return null;
        }

        const user = json.result[0];

        const stats = {
            platform: 'codeforces',
            username,
            rating: user.rating || 0,
            ranking: user.rank || 'unrated',
            maxRating: user.maxRating || 0,
            maxRank: user.maxRank || 'unrated',
            solvedCount: 0, // We'll fetch this separately
            lastFetched: new Date(),
        };

        // Fetch solved problems count
        try {
            const statusResp = await fetch(`https://codeforces.com/api/user.status?handle=${username}&from=1&count=10000`);
            const statusJson = await statusResp.json();
            if (statusJson.status === 'OK') {
                const solved = new Set<string>();
                for (const sub of statusJson.result) {
                    if (sub.verdict === 'OK') {
                        solved.add(`${sub.problem.contestId}-${sub.problem.index}`);
                    }
                }
                stats.solvedCount = solved.size;
            }
        } catch (e) {
            console.warn('Could not fetch CF solved count:', (e as Error).message);
        }

        // Upsert into MongoDB
        await PlatformStats.findOneAndUpdate(
            { platform: 'codeforces', username },
            stats,
            { upsert: true, new: true }
        );

        // Cache in Redis (1 hour TTL)
        await redis.set(`stats:codeforces:${username}`, JSON.stringify(stats), 'EX', 3600);

        console.log(`✅ Codeforces stats fetched for ${username}: rating ${stats.rating}`);
        return stats;
    } catch (err) {
        console.error('Codeforces fetch error:', (err as Error).message);
        return null;
    }
};

// ─── GitHub ──────────────────────────────────────────────
export const fetchGitHubStats = async (username: string) => {
    try {
        const response = await fetch(`https://api.github.com/users/${username}`, {
            headers: { 'Accept': 'application/vnd.github.v3+json' },
        });

        if (!response.ok) {
            console.warn(`GitHub user "${username}" not found.`);
            return null;
        }

        const user = await response.json();

        // Fetch repos to compute stats
        const reposResp = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
            headers: { 'Accept': 'application/vnd.github.v3+json' },
        });
        const repos = await reposResp.json();

        const totalStars = Array.isArray(repos)
            ? repos.reduce((sum: number, r: any) => sum + (r.stargazers_count || 0), 0)
            : 0;

        const totalForks = Array.isArray(repos)
            ? repos.reduce((sum: number, r: any) => sum + (r.forks_count || 0), 0)
            : 0;

        // Get languages from repos
        const languages: Record<string, number> = {};
        if (Array.isArray(repos)) {
            for (const repo of repos) {
                if (repo.language) {
                    languages[repo.language] = (languages[repo.language] || 0) + 1;
                }
            }
        }

        const stats = {
            username,
            publicRepos: user.public_repos || 0,
            followers: user.followers || 0,
            following: user.following || 0,
            totalStars,
            totalForks,
            totalCommits: 0, // GitHub API doesn't give this easily without auth
            streak: 0,
            topLanguages: languages,
            avatarUrl: user.avatar_url || '',
            bio: user.bio || '',
            lastFetched: new Date(),
        };

        // Upsert into MongoDB
        await GitHubStats.findOneAndUpdate(
            { username },
            stats,
            { upsert: true, new: true }
        );

        // Cache in Redis (1 hour TTL)
        await redis.set(`stats:github:${username}`, JSON.stringify(stats), 'EX', 3600);

        console.log(`✅ GitHub stats fetched for ${username}: ${stats.publicRepos} repos, ${totalStars} stars`);
        return stats;
    } catch (err) {
        console.error('GitHub fetch error:', (err as Error).message);
        return null;
    }
};
