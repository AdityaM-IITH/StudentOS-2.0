import { Request, Response } from 'express';
import { redis } from '../cache/redis';

// ─── LeetCode Problem Tag Breakdown ──────────────────────
const fetchLCTagBreakdown = async (username: string) => {
    try {
        const query = `
            query userProblemsSolved($username: String!) {
                matchedUser(username: $username) {
                    tagProblemCounts {
                        advanced { tagName tagSlug problemsSolved }
                        intermediate { tagName tagSlug problemsSolved }
                        fundamental { tagName tagSlug problemsSolved }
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
        const tags = json?.data?.matchedUser?.tagProblemCounts;
        if (!tags) return [];

        const all = [
            ...(tags.fundamental || []),
            ...(tags.intermediate || []),
            ...(tags.advanced || []),
        ];

        return all
            .map((t: any) => ({ tag: t.tagName, count: t.problemsSolved }))
            .sort((a: any, b: any) => b.count - a.count);
    } catch (err) {
        console.error('LC tag breakdown error:', (err as Error).message);
        return [];
    }
};

// ─── LeetCode Submission Time-of-Day Analysis ───────────
const fetchLCSubmissionTimes = async (username: string) => {
    try {
        const query = `
            query userProfileCalendar($username: String!) {
                matchedUser(username: $username) {
                    userCalendar { submissionCalendar }
                }
                recentAcSubmissionList(username: $username, limit: 100) {
                    timestamp
                }
            }
        `;
        const response = await fetch('https://leetcode.com/graphql', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, variables: { username } }),
        });
        const json = await response.json();
        const submissions = json?.data?.recentAcSubmissionList || [];

        const hourCounts = new Array(24).fill(0);
        for (const s of submissions) {
            const hour = new Date(parseInt(s.timestamp) * 1000).getHours();
            hourCounts[hour]++;
        }

        return hourCounts.map((count, hour) => ({ hour, count }));
    } catch (err) {
        console.error('LC submission times error:', (err as Error).message);
        return new Array(24).fill(0).map((_, hour) => ({ hour, count: 0 }));
    }
};

// ─── Codeforces Submission Time-of-Day Analysis ─────────
const fetchCFSubmissionTimes = async (username: string) => {
    try {
        const response = await fetch(`https://codeforces.com/api/user.status?handle=${username}&from=1&count=500`);
        const json = await response.json();

        const hourCounts = new Array(24).fill(0);
        if (json.status === 'OK') {
            for (const s of json.result) {
                const hour = new Date(s.creationTimeSeconds * 1000).getHours();
                hourCounts[hour]++;
            }
        }

        return hourCounts.map((count, hour) => ({ hour, count }));
    } catch (err) {
        console.error('CF submission times error:', (err as Error).message);
        return new Array(24).fill(0).map((_, hour) => ({ hour, count: 0 }));
    }
};

// ─── Codeforces Rating Prediction ───────────────────────
const fetchCFRatingPrediction = async (username: string) => {
    try {
        const response = await fetch(`https://codeforces.com/api/user.rating?handle=${username}`);
        const json = await response.json();
        if (json.status !== 'OK' || json.result.length < 3) return null;

        const history = json.result.map((r: any) => ({
            date: new Date(r.ratingUpdateTimeSeconds * 1000).toISOString().split('T')[0],
            rating: r.newRating,
        }));

        // Simple linear regression on last 10 contests
        const recent = history.slice(-10);
        const n = recent.length;
        const xMean = (n - 1) / 2;
        const yMean = recent.reduce((s: number, r: any) => s + r.rating, 0) / n;

        let numerator = 0, denominator = 0;
        for (let i = 0; i < n; i++) {
            numerator += (i - xMean) * (recent[i].rating - yMean);
            denominator += (i - xMean) * (i - xMean);
        }

        const slope = denominator !== 0 ? numerator / denominator : 0;
        const intercept = yMean - slope * xMean;
        const currentRating = recent[n - 1].rating;

        return {
            history,
            prediction: {
                current: currentRating,
                in30Days: Math.round(currentRating + slope * 2),
                in60Days: Math.round(currentRating + slope * 4),
                in90Days: Math.round(currentRating + slope * 6),
                trend: slope > 0 ? 'up' : slope < 0 ? 'down' : 'stable',
                ratePerContest: Math.round(slope),
            },
        };
    } catch (err) {
        console.error('CF rating prediction error:', (err as Error).message);
        return null;
    }
};

// ─── LeetCode Contest Rating Prediction ─────────────────
const fetchLCRatingPrediction = async (username: string) => {
    try {
        const query = `
            query userContestRankingInfo($username: String!) {
                userContestRankingHistory(username: $username) {
                    attended
                    rating
                    contest { title startTime }
                }
            }
        `;
        const response = await fetch('https://leetcode.com/graphql', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, variables: { username } }),
        });
        const json = await response.json();
        const history = (json?.data?.userContestRankingHistory || [])
            .filter((h: any) => h.attended)
            .map((h: any) => ({
                date: new Date(h.contest.startTime * 1000).toISOString().split('T')[0],
                rating: Math.round(h.rating),
            }));

        if (history.length < 3) return null;

        const recent = history.slice(-10);
        const n = recent.length;
        const xMean = (n - 1) / 2;
        const yMean = recent.reduce((s: number, r: any) => s + r.rating, 0) / n;

        let numerator = 0, denominator = 0;
        for (let i = 0; i < n; i++) {
            numerator += (i - xMean) * (recent[i].rating - yMean);
            denominator += (i - xMean) * (i - xMean);
        }

        const slope = denominator !== 0 ? numerator / denominator : 0;
        const currentRating = recent[n - 1].rating;

        return {
            history,
            prediction: {
                current: currentRating,
                in30Days: Math.round(currentRating + slope * 2),
                in60Days: Math.round(currentRating + slope * 4),
                in90Days: Math.round(currentRating + slope * 6),
                trend: slope > 0 ? 'up' : slope < 0 ? 'down' : 'stable',
                ratePerContest: Math.round(slope),
            },
        };
    } catch (err) {
        console.error('LC rating prediction error:', (err as Error).message);
        return null;
    }
};

// ─── Personal Bests ─────────────────────────────────────
const fetchPersonalBests = async (lcUsername?: string, cfUsername?: string) => {
    const bests: any = {};

    // CF personal bests
    if (cfUsername) {
        try {
            const ratingResp = await fetch(`https://codeforces.com/api/user.rating?handle=${cfUsername}`);
            const ratingJson = await ratingResp.json();
            if (ratingJson.status === 'OK' && ratingJson.result.length > 0) {
                const bestRank = ratingJson.result.reduce((min: any, r: any) => r.rank < min.rank ? r : min, ratingJson.result[0]);
                bests.bestCFContestRank = { rank: bestRank.rank, contest: bestRank.contestName };
                const maxRating = ratingJson.result.reduce((max: any, r: any) => r.newRating > max.newRating ? r : max, ratingJson.result[0]);
                bests.peakCFRating = maxRating.newRating;
            }

            // Most problems in a day
            const subResp = await fetch(`https://codeforces.com/api/user.status?handle=${cfUsername}&from=1&count=10000`);
            const subJson = await subResp.json();
            if (subJson.status === 'OK') {
                const dayCount: Record<string, number> = {};
                for (const s of subJson.result) {
                    if (s.verdict === 'OK') {
                        const date = new Date(s.creationTimeSeconds * 1000).toISOString().split('T')[0];
                        dayCount[date] = (dayCount[date] || 0) + 1;
                    }
                }
                const best = Object.entries(dayCount).sort(([, a], [, b]) => (b as number) - (a as number))[0];
                if (best) {
                    bests.mostCFProblemsInDay = { count: best[1], date: best[0] };
                }
            }
        } catch (err) {
            console.error('CF personal bests error:', (err as Error).message);
        }
    }

    return bests;
};

// ─── Radar Chart Data (Platform Comparison) ─────────────
const computeRadarData = (lcTags: any[], cfSolved: number, lcSolved: number) => {
    const categories = ['DP', 'Graphs', 'Trees', 'Binary Search', 'Greedy', 'Math'];
    const tagMap: Record<string, number> = {};
    for (const t of lcTags) {
        tagMap[t.tag] = t.count;
    }

    return categories.map((cat) => {
        const lcVal = tagMap[cat] || tagMap[`Dynamic Programming`] && cat === 'DP'
            ? (tagMap['Dynamic Programming'] || tagMap[cat] || 0)
            : (tagMap[cat] || 0);

        return {
            subject: cat,
            leetcode: lcVal,
            fullMark: Math.max(lcVal + 20, 50),
        };
    });
};

// ─── Weekly Target Suggestion ───────────────────────────
const computeWeeklyTarget = (lcTags: any[], lcSolved: number, cfSolved: number, cfRating: number) => {
    const weakAreas: string[] = [];
    const strongAreas: string[] = [];

    if (lcTags.length > 0) {
        const sorted = [...lcTags].sort((a, b) => a.count - b.count);
        weakAreas.push(...sorted.slice(0, 3).map((t) => t.tag));
        strongAreas.push(...sorted.slice(-3).map((t) => t.tag));
    }

    const totalProblems = lcSolved + cfSolved;
    let weeklyProblems = 7;
    let contestsTarget = 1;
    let focus = '';

    if (totalProblems < 200) {
        weeklyProblems = 10;
        focus = 'Focus on fundamentals — arrays, strings, sorting, and basic data structures.';
    } else if (totalProblems < 500) {
        weeklyProblems = 7;
        focus = `Focus on weak areas: ${weakAreas.slice(0, 2).join(', ')}. Try medium-difficulty problems.`;
    } else if (totalProblems < 1000) {
        weeklyProblems = 5;
        contestsTarget = 2;
        focus = `Push into hard problems. Work on ${weakAreas[0] || 'advanced topics'}. Participate in every weekly contest.`;
    } else {
        weeklyProblems = 4;
        contestsTarget = 2;
        focus = `You're strong! Focus on contest performance. Target hard problems in ${weakAreas[0] || 'DP'} and ${weakAreas[1] || 'Graphs'}.`;
    }

    return {
        weeklyProblems,
        contestsTarget,
        focus,
        weakAreas: weakAreas.slice(0, 3),
        strongAreas: strongAreas.slice(0, 3),
    };
};

// ─── Main Analytics Endpoint ────────────────────────────
export const getAnalytics = async (req: Request, res: Response) => {
    const lcUsername = req.query.lc as string | undefined;
    const cfUsername = req.query.cf as string | undefined;
    const cacheKey = `analytics:${lcUsername || 'x'}:${cfUsername || 'x'}`;

    try {
        const cached = await redis.get(cacheKey);
        if (cached) {
            return res.status(200).json({ source: 'cache', data: JSON.parse(cached) });
        }

        const [lcTags, lcTimes, cfTimes, cfPrediction, lcPrediction, personalBests] = await Promise.all([
            lcUsername ? fetchLCTagBreakdown(lcUsername) : Promise.resolve([]),
            lcUsername ? fetchLCSubmissionTimes(lcUsername) : Promise.resolve([]),
            cfUsername ? fetchCFSubmissionTimes(cfUsername) : Promise.resolve([]),
            cfUsername ? fetchCFRatingPrediction(cfUsername) : Promise.resolve(null),
            lcUsername ? fetchLCRatingPrediction(lcUsername) : Promise.resolve(null),
            fetchPersonalBests(lcUsername, cfUsername),
        ]);

        // Merge time-of-day data
        const timeOfDay = Array.from({ length: 24 }, (_, hour) => ({
            hour,
            leetcode: (lcTimes as any[]).find((t) => t.hour === hour)?.count || 0,
            codeforces: (cfTimes as any[]).find((t) => t.hour === hour)?.count || 0,
            total: ((lcTimes as any[]).find((t) => t.hour === hour)?.count || 0) +
                   ((cfTimes as any[]).find((t) => t.hour === hour)?.count || 0),
        }));

        const peakHour = timeOfDay.reduce((max, t) => t.total > max.total ? t : max, timeOfDay[0]);

        const lcSolved = lcTags.reduce((sum: number, t: any) => sum + t.count, 0) || 0;
        const cfSolvedCount = personalBests.mostCFProblemsInDay ? 1 : 0; // approximate
        const radarData = computeRadarData(lcTags, cfSolvedCount, lcSolved);

        const weeklyTarget = computeWeeklyTarget(
            lcTags,
            lcSolved,
            cfSolvedCount,
            cfPrediction?.prediction?.current || 0
        );

        const result = {
            tagBreakdown: lcTags.slice(0, 20),
            timeOfDay,
            peakHour: { hour: peakHour.hour, label: `${peakHour.hour}:00 - ${peakHour.hour + 1}:00` },
            radarData,
            ratingPrediction: {
                codeforces: cfPrediction,
                leetcode: lcPrediction,
            },
            personalBests,
            weeklyTarget,
        };

        await redis.set(cacheKey, JSON.stringify(result), 'EX', 1800);

        return res.status(200).json({ source: 'fresh', data: result });
    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
