import { Request, Response } from 'express';
import { User } from '../models/User';
import { PlatformStats } from '../models/PlatformStats';
import { GitHubStats } from '../models/GitHubStats';
import { redis } from '../cache/redis';

// ─── Compute Badges (using PEAK rating) ────────────────
interface Badge {
    id: string;
    title: string;
    description: string;
    icon: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    earned: boolean;
}

const computeBadges = (lcSolved: number, cfPeakRating: number, cfSolved: number, cfBestRank: number, streakDays: number): Badge[] => {
    return [
        // LC milestones
        { id: 'lc-50', title: 'Getting Started', description: 'Solved 50 LeetCode problems', icon: '🌱', rarity: 'common', earned: lcSolved >= 50 },
        { id: 'lc-100', title: 'Century', description: 'Solved 100 LeetCode problems', icon: '💯', rarity: 'common', earned: lcSolved >= 100 },
        { id: 'lc-250', title: 'Problem Crusher', description: 'Solved 250 LeetCode problems', icon: '🔨', rarity: 'rare', earned: lcSolved >= 250 },
        { id: 'lc-500', title: 'Half Millennium', description: 'Solved 500 LeetCode problems', icon: '⚔️', rarity: 'epic', earned: lcSolved >= 500 },
        { id: 'lc-1000', title: 'LeetCode Legend', description: 'Solved 1000 LeetCode problems', icon: '👑', rarity: 'legendary', earned: lcSolved >= 1000 },

        // CF milestones — uses PEAK (max) rating
        { id: 'cf-pupil', title: 'Pupil', description: 'Peak rating 1200+ on Codeforces', icon: '🟢', rarity: 'common', earned: cfPeakRating >= 1200 },
        { id: 'cf-specialist', title: 'Specialist', description: 'Peak rating 1400+ on Codeforces', icon: '🔵', rarity: 'rare', earned: cfPeakRating >= 1400 },
        { id: 'cf-expert', title: 'Expert', description: 'Peak rating 1600+ on Codeforces', icon: '🟣', rarity: 'epic', earned: cfPeakRating >= 1600 },
        { id: 'cf-master', title: 'Candidate Master', description: 'Peak rating 1900+ on Codeforces', icon: '🟠', rarity: 'legendary', earned: cfPeakRating >= 1900 },

        // Combined
        { id: 'total-200', title: 'Dual Wielder', description: 'Solved 200+ across LC + CF combined', icon: '⚡', rarity: 'rare', earned: (lcSolved + cfSolved) >= 200 },
        { id: 'total-1000', title: 'Problem Machine', description: 'Solved 1000+ across all platforms', icon: '🤖', rarity: 'legendary', earned: (lcSolved + cfSolved) >= 1000 },

        // Streak
        { id: 'streak-7', title: 'Week Warrior', description: '7-day coding streak', icon: '🔥', rarity: 'common', earned: streakDays >= 7 },
        { id: 'streak-30', title: 'Monthly Grinder', description: '30-day coding streak', icon: '🔥🔥', rarity: 'rare', earned: streakDays >= 30 },
        { id: 'streak-100', title: 'Relentless', description: '100-day coding streak', icon: '💎', rarity: 'legendary', earned: streakDays >= 100 },

        // Contest
        { id: 'cf-top100', title: 'Top 100', description: 'Finished in top 100 in a CF contest', icon: '🏅', rarity: 'epic', earned: cfBestRank > 0 && cfBestRank <= 100 },
        { id: 'cf-top500', title: 'Top 500', description: 'Finished in top 500 in a CF contest', icon: '🎖️', rarity: 'rare', earned: cfBestRank > 0 && cfBestRank <= 500 },
    ];
};

// ─── Helper: Fetch CF peak rating from API ──────────────
const getCFPeakRating = async (handle: string): Promise<number> => {
    try {
        const resp = await fetch(`https://codeforces.com/api/user.info?handles=${handle}`);
        const json = await resp.json();
        if (json.status === 'OK' && json.result?.[0]) {
            return json.result[0].maxRating || 0;
        }
    } catch {}
    return 0;
};

// ─── Add Friend by platform username ────────────────────
export const addFriend = async (req: Request, res: Response) => {
    try {
        // @ts-ignore
        const userId = req.userId;
        const { username, platform } = req.body;

        if (!username || !platform) {
            return res.status(400).json({ message: 'Username and platform are required' });
        }

        // Search by platform username
        let query: any = {};
        if (platform === 'leetcode') query = { leetcodeUsername: username };
        else if (platform === 'codeforces') query = { codeforcesUsername: username };
        else if (platform === 'github') query = { githubUsername: username };
        else return res.status(400).json({ message: 'Invalid platform' });

        const friend = await User.findOne(query);
        if (!friend) {
            return res.status(404).json({ message: `No user found with ${platform} username "${username}"` });
        }

        if (friend._id.toString() === userId) {
            return res.status(400).json({ message: "You can't add yourself" });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (user.friends.some((f) => f.toString() === friend._id.toString())) {
            return res.status(400).json({ message: 'Already friends' });
        }

        user.friends.push(friend._id as any);
        await user.save();

        return res.status(200).json({ message: 'Friend added', friend: { name: friend.name } });
    } catch (error) {
        console.error('Add friend error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ─── Remove Friend ──────────────────────────────────────
export const removeFriend = async (req: Request, res: Response) => {
    try {
        // @ts-ignore
        const userId = req.userId;
        const friendId = req.params.friendId as string;

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.friends = user.friends.filter((f) => f.toString() !== friendId);
        await user.save();

        return res.status(200).json({ message: 'Friend removed' });
    } catch (error) {
        console.error('Remove friend error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ─── Get Leaderboard (with platform filter) ─────────────
export const getLeaderboard = async (req: Request, res: Response) => {
    try {
        // @ts-ignore
        const userId = req.userId;
        const platform = (req.query.platform as string) || 'all';

        const user = await User.findById(userId).populate('friends', 'name email leetcodeUsername codeforcesUsername githubUsername');
        if (!user) return res.status(404).json({ message: 'User not found' });

        const allUsers = [user, ...(user.friends as any[])];

        const leaderboard = await Promise.all(
            allUsers.map(async (u: any) => {
                let lcSolved = 0, cfRating = 0, cfMaxRating = 0, cfSolved = 0;
                let ghRepos = 0, ghStars = 0, ghFollowers = 0;

                if (u.leetcodeUsername) {
                    const lcData = await PlatformStats.findOne({ platform: 'leetcode', username: u.leetcodeUsername });
                    lcSolved = lcData?.solvedCount || 0;
                }

                if (u.codeforcesUsername) {
                    const cfData = await PlatformStats.findOne({ platform: 'codeforces', username: u.codeforcesUsername });
                    cfRating = cfData?.rating || 0;
                    cfMaxRating = (cfData as any)?.maxRating || 0;
                    cfSolved = cfData?.solvedCount || 0;
                }

                if (u.githubUsername) {
                    const ghData = await GitHubStats.findOne({ username: u.githubUsername });
                    ghRepos = (ghData as any)?.publicRepos || 0;
                    ghStars = (ghData as any)?.totalStars || 0;
                    ghFollowers = (ghData as any)?.followers || 0;
                }

                return {
                    _id: u._id,
                    name: u.name,
                    leetcodeUsername: u.leetcodeUsername || '',
                    codeforcesUsername: u.codeforcesUsername || '',
                    githubUsername: u.githubUsername || '',
                    lcSolved,
                    cfRating,
                    cfMaxRating,
                    cfSolved,
                    ghRepos,
                    ghStars,
                    ghFollowers,
                    totalSolved: lcSolved + cfSolved,
                    isYou: u._id.toString() === userId,
                };
            })
        );

        // Sort based on platform filter
        if (platform === 'leetcode') {
            leaderboard.sort((a, b) => b.lcSolved - a.lcSolved);
        } else if (platform === 'codeforces') {
            leaderboard.sort((a, b) => b.cfMaxRating - a.cfMaxRating);
        } else if (platform === 'github') {
            leaderboard.sort((a, b) => b.ghStars - a.ghStars);
        } else {
            leaderboard.sort((a, b) => b.totalSolved - a.totalSolved);
        }

        return res.status(200).json({ data: leaderboard });
    } catch (error) {
        console.error('Leaderboard error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ─── Get Badges (using peak/max rating) ─────────────────
export const getBadges = async (req: Request, res: Response) => {
    try {
        // @ts-ignore
        const userId = req.userId;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        let lcSolved = 0, cfPeakRating = 0, cfSolved = 0, cfBestRank = Infinity;

        if (user.leetcodeUsername) {
            const lcData = await PlatformStats.findOne({ platform: 'leetcode', username: user.leetcodeUsername });
            lcSolved = lcData?.solvedCount || 0;
        }

        if (user.codeforcesUsername) {
            const cfData = await PlatformStats.findOne({ platform: 'codeforces', username: user.codeforcesUsername });
            cfSolved = cfData?.solvedCount || 0;

            // Use peak rating from CF API
            cfPeakRating = await getCFPeakRating(user.codeforcesUsername);

            // Also fallback to stored maxRating
            if (cfPeakRating === 0) {
                cfPeakRating = (cfData as any)?.maxRating || 0;
            }

            // Fetch best contest rank
            try {
                const resp = await fetch(`https://codeforces.com/api/user.rating?handle=${user.codeforcesUsername}`);
                const json = await resp.json();
                if (json.status === 'OK' && json.result.length > 0) {
                    cfBestRank = json.result.reduce((min: number, r: any) => Math.min(min, r.rank), Infinity);
                }
            } catch {}
        }

        // Get streak data
        let streakDays = 0;
        const streakKey = `streak:${user.leetcodeUsername || 'none'}:${user.codeforcesUsername || 'none'}:${user.githubUsername || 'none'}`;
        const streakCached = await redis.get(streakKey);
        if (streakCached) {
            const streakData = JSON.parse(streakCached);
            streakDays = streakData.currentStreak || 0;
        }

        const badges = computeBadges(lcSolved, cfPeakRating, cfSolved, cfBestRank, streakDays);

        return res.status(200).json({
            data: {
                badges,
                earned: badges.filter((b) => b.earned).length,
                total: badges.length,
                cfPeakRating,
            },
        });
    } catch (error) {
        console.error('Badges error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ─── Public Profile ─────────────────────────────────────
export const getPublicProfile = async (req: Request, res: Response) => {
    const name = req.params.username as string;

    try {
        const user = await User.findOne({
            $or: [
                { name: { $regex: new RegExp(`^${name}$`, 'i') } },
                { leetcodeUsername: name },
                { codeforcesUsername: name },
                { githubUsername: name },
            ],
        }).select('-passwordHash -friends');

        if (!user) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        let lcSolved = 0, cfPeakRating = 0, cfSolved = 0, cfRank = '';

        if (user.leetcodeUsername) {
            const lcData = await PlatformStats.findOne({ platform: 'leetcode', username: user.leetcodeUsername });
            lcSolved = lcData?.solvedCount || 0;
        }

        if (user.codeforcesUsername) {
            const cfData = await PlatformStats.findOne({ platform: 'codeforces', username: user.codeforcesUsername });
            cfSolved = cfData?.solvedCount || 0;
            cfRank = (cfData as any)?.ranking || '';
            cfPeakRating = await getCFPeakRating(user.codeforcesUsername);
            if (cfPeakRating === 0) cfPeakRating = (cfData as any)?.maxRating || 0;
        }

        const badges = computeBadges(lcSolved, cfPeakRating, cfSolved, Infinity, 0)
            .filter((b) => b.earned);

        return res.status(200).json({
            data: {
                name: user.name,
                leetcodeUsername: user.leetcodeUsername || '',
                codeforcesUsername: user.codeforcesUsername || '',
                githubUsername: user.githubUsername || '',
                joinedAt: user.createdAt,
                stats: { lcSolved, cfPeakRating, cfSolved, cfRank, totalSolved: lcSolved + cfSolved },
                badges,
            },
        });
    } catch (error) {
        console.error('Public profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
