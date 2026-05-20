import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuthStore } from '../store/useAuthStore';
import { Trophy, GitCommit, Target, Star, GitFork, Users, Settings, TrendingUp, CalendarDays } from 'lucide-react';
import { motion } from 'framer-motion';
import RatingChart from '../components/RatingChart';
import Heatmap from '../components/Heatmap';
import StreakTracker from '../components/StreakTracker';
import ActivityFeed from '../components/ActivityFeed';
import CountUp from '../components/CountUp';
import AnimatedChart from '../components/AnimatedChart';

const fetchStats = async (endpoint: string) => {
  const { data } = await apiClient.get(endpoint);
  return data;
};

// Viewport-animated card wrapper
const AnimCard = ({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 30, scale: 0.97 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once: true, margin: '-50px' }}
    transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    className={className}
  >
    {children}
  </motion.div>
);

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);

  const hasCP = user?.leetcodeUsername || user?.codeforcesUsername;
  const hasGithub = user?.githubUsername;

  // Count how many CP platforms are active to dynamically size the grid
  const cpCount = (user?.leetcodeUsername ? 1 : 0) + (user?.codeforcesUsername ? 1 : 0);
  const cpGridCols = cpCount === 1 ? 'grid-cols-1 max-w-2xl mx-auto' : 'grid-cols-1 lg:grid-cols-2';

  // ─── Stats Queries ─────────────────────────────────
  const { data: lcStats, isLoading: lcLoading } = useQuery({
    queryKey: ['stats', 'leetcode', user?.leetcodeUsername],
    queryFn: () => fetchStats(`/stats/leetcode/${user?.leetcodeUsername}`),
    enabled: !!user?.leetcodeUsername, refetchInterval: 60000, retry: 2,
  });

  const { data: cfStats, isLoading: cfLoading } = useQuery({
    queryKey: ['stats', 'codeforces', user?.codeforcesUsername],
    queryFn: () => fetchStats(`/stats/codeforces/${user?.codeforcesUsername}`),
    enabled: !!user?.codeforcesUsername, refetchInterval: 60000, retry: 2,
  });

  const { data: ghStats, isLoading: ghLoading } = useQuery({
    queryKey: ['stats', 'github', user?.githubUsername],
    queryFn: () => fetchStats(`/stats/github/${user?.githubUsername}`),
    enabled: !!user?.githubUsername, refetchInterval: 60000, retry: 2,
  });

  // ─── Contest Rating Queries ────────────────────────
  const { data: lcContest } = useQuery({
    queryKey: ['contest', 'leetcode', user?.leetcodeUsername],
    queryFn: () => fetchStats(`/charts/contest/leetcode/${user?.leetcodeUsername}`),
    enabled: !!user?.leetcodeUsername, retry: 1,
  });

  const { data: cfContest } = useQuery({
    queryKey: ['contest', 'codeforces', user?.codeforcesUsername],
    queryFn: () => fetchStats(`/charts/contest/codeforces/${user?.codeforcesUsername}`),
    enabled: !!user?.codeforcesUsername, retry: 1,
  });

  // ─── Heatmap Queries ──────────────────────────────
  const { data: lcHeatmap } = useQuery({
    queryKey: ['heatmap', 'leetcode', user?.leetcodeUsername],
    queryFn: () => fetchStats(`/charts/heatmap/leetcode/${user?.leetcodeUsername}`),
    enabled: !!user?.leetcodeUsername, retry: 1,
  });

  const { data: cfHeatmap } = useQuery({
    queryKey: ['heatmap', 'codeforces', user?.codeforcesUsername],
    queryFn: () => fetchStats(`/charts/heatmap/codeforces/${user?.codeforcesUsername}`),
    enabled: !!user?.codeforcesUsername, retry: 1,
  });

  const { data: ghHeatmap } = useQuery({
    queryKey: ['heatmap', 'github', user?.githubUsername],
    queryFn: () => fetchStats(`/charts/heatmap/github/${user?.githubUsername}`),
    enabled: !!user?.githubUsername, retry: 1,
  });

  // ─── Unified Streak ───────────────────────────────
  const streakParams = new URLSearchParams();
  if (user?.leetcodeUsername) streakParams.set('lc', user.leetcodeUsername);
  if (user?.codeforcesUsername) streakParams.set('cf', user.codeforcesUsername);
  if (user?.githubUsername) streakParams.set('gh', user.githubUsername);

  const { data: streakData, isLoading: streakLoading } = useQuery({
    queryKey: ['streak', user?.leetcodeUsername, user?.codeforcesUsername, user?.githubUsername],
    queryFn: () => fetchStats(`/streak?${streakParams.toString()}`),
    enabled: !!(user?.leetcodeUsername || user?.codeforcesUsername || user?.githubUsername),
    retry: 1,
  });

  // ─── Unified Activity Feed ────────────────────────
  const feedParams = new URLSearchParams();
  if (user?.leetcodeUsername) feedParams.set('lc', user.leetcodeUsername);
  if (user?.codeforcesUsername) feedParams.set('cf', user.codeforcesUsername);
  if (user?.githubUsername) feedParams.set('gh', user.githubUsername);

  const { data: feedData, isLoading: feedLoading } = useQuery({
    queryKey: ['feed', user?.leetcodeUsername, user?.codeforcesUsername, user?.githubUsername],
    queryFn: () => fetchStats(`/feed?${feedParams.toString()}`),
    enabled: !!(user?.leetcodeUsername || user?.codeforcesUsername || user?.githubUsername),
    retry: 1,
  });

  // ─── Computed Total ────────────────────────────────
  const lcSolved = lcStats?.data?.solvedCount || 0;
  const cfSolved = cfStats?.data?.solvedCount || 0;
  const totalSolved = lcSolved + cfSolved;

  const SkeletonCard = () => (
    <div className="animate-pulse space-y-4 py-2">
      <div className="h-4 bg-slate-800 rounded w-3/4"></div>
      <div className="h-8 bg-slate-800 rounded w-1/2"></div>
      <div className="h-4 bg-slate-800 rounded w-5/6"></div>
    </div>
  );

  return (
    <div className="p-8">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6"
      >
        <h2 className="text-3xl font-bold text-white mb-2">Welcome, {user?.name}</h2>
        <p className="text-slate-400">Here is your unified coding overview.</p>
      </motion.header>

      {/* ═══════════════ Total Questions Hero ═══════════════ */}
      {(hasCP) && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mb-8 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">Total Problems Solved (All Platforms)</p>
              <div className="flex items-baseline gap-3">
                <CountUp
                  end={totalSolved}
                  duration={2}
                  className="text-5xl font-extrabold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
                />
                <span className="text-slate-500 text-sm">problems</span>
              </div>
            </div>
            <div className="flex gap-6">
              {user?.leetcodeUsername && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', delay: 0.3 }}
                  className="text-center"
                >
                  <CountUp end={lcSolved} duration={1.8} className="text-2xl font-bold text-yellow-400" />
                  <p className="text-xs text-slate-500">LeetCode</p>
                </motion.div>
              )}
              {user?.codeforcesUsername && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', delay: 0.45 }}
                  className="text-center"
                >
                  <CountUp end={cfSolved} duration={1.8} className="text-2xl font-bold text-blue-400" />
                  <p className="text-xs text-slate-500">Codeforces</p>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* ═══════════════ Streak Tracker ═══════════════ */}
      {(hasCP || hasGithub) && (
        <div className="mb-10">
          <StreakTracker data={streakData?.data || null} isLoading={streakLoading} />
        </div>
      )}

      {/* Setup Prompt */}
      {!hasCP && !hasGithub && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-8 text-center mb-10">
          <Settings className="w-12 h-12 text-blue-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Link Your Accounts</h3>
          <p className="text-slate-400 mb-6 max-w-md mx-auto">
            Head over to Settings to connect your LeetCode, Codeforces, and GitHub accounts.
          </p>
          <Link to="/settings"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
            <Settings className="w-5 h-5" /> Go to Settings
          </Link>
        </motion.div>
      )}

      {/* ═══════════════ CP Section ═══════════════ */}
      {hasCP && (
        <section className="mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-3 mb-6"
          >
            <Trophy className="w-6 h-6 text-yellow-500" />
            <h3 className="text-xl font-semibold text-white">Competitive Programming</h3>
          </motion.div>

          {/* Stats Cards */}
          <div className={`grid ${cpGridCols} gap-6 mb-8`}>
            {/* LeetCode Card */}
            {user?.leetcodeUsername && (
              <AnimCard delay={0} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-yellow-500 text-lg">⚡</span>
                  <h4 className="font-semibold text-white">LeetCode</h4>
                  <span className="text-xs text-slate-500 ml-auto">@{user.leetcodeUsername}</span>
                </div>
                {lcLoading ? <SkeletonCard /> : lcStats?.data ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-slate-400 text-sm">Problems Solved</p>
                        <CountUp end={lcStats.data.solvedCount || 0} duration={1.5} className="text-3xl font-bold text-white" />
                      </div>
                      <Target className="w-8 h-8 text-blue-500 opacity-50" />
                    </div>
                    {lcStats.data.problemBreakdown && (
                      <div className="flex gap-3 text-sm">
                        <motion.span initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
                          className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full">
                          Easy: <CountUp end={lcStats.data.problemBreakdown.easy} duration={1.2} />
                        </motion.span>
                        <motion.span initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }}
                          className="bg-yellow-500/10 text-yellow-400 px-3 py-1 rounded-full">
                          Med: <CountUp end={lcStats.data.problemBreakdown.medium} duration={1.4} />
                        </motion.span>
                        <motion.span initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.4 }}
                          className="bg-red-500/10 text-red-400 px-3 py-1 rounded-full">
                          Hard: <CountUp end={lcStats.data.problemBreakdown.hard} duration={1.6} />
                        </motion.span>
                      </div>
                    )}
                  </div>
                ) : <p className="text-slate-500 text-sm">Could not load LeetCode stats.</p>}
              </AnimCard>
            )}

            {/* Codeforces Card */}
            {user?.codeforcesUsername && (
              <AnimCard delay={0.1} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-blue-500 text-lg">🏆</span>
                  <h4 className="font-semibold text-white">Codeforces</h4>
                  <span className="text-xs text-slate-500 ml-auto">@{user.codeforcesUsername}</span>
                </div>
                {cfLoading ? <SkeletonCard /> : cfStats?.data ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-slate-400 text-sm">Rating</p>
                        <CountUp end={cfStats.data.rating || 0} duration={1.5} className="text-3xl font-bold text-white" />
                      </div>
                      <div className="text-right">
                        <p className="text-slate-400 text-sm">Rank</p>
                        <p className="text-lg font-semibold text-blue-400 capitalize">{cfStats.data.ranking || 'unrated'}</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center border-t border-slate-800 pt-4">
                      <div>
                        <p className="text-slate-400 text-sm">Problems Solved</p>
                        <CountUp end={cfStats.data.solvedCount || 0} duration={1.5} className="text-2xl font-bold text-white" />
                      </div>
                      <div className="text-right">
                        <p className="text-slate-400 text-sm">Max Rating</p>
                        <CountUp end={cfStats.data.maxRating || 0} duration={1.8} className="text-lg font-semibold text-emerald-400" />
                      </div>
                    </div>
                  </div>
                ) : <p className="text-slate-500 text-sm">Could not load Codeforces stats.</p>}
              </AnimCard>
            )}
          </div>

          {/* Contest Rating Charts */}
          <div className={`grid ${cpGridCols} gap-6 mb-8`}>
            {user?.leetcodeUsername && (
              <AnimCard delay={0} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-yellow-500" />
                  <h4 className="font-semibold text-white">LeetCode Contest Rating</h4>
                </div>
                <AnimatedChart>
                  {(isVisible) => (
                    <RatingChart data={lcContest?.data || []} platform="leetcode" isVisible={isVisible} />
                  )}
                </AnimatedChart>
              </AnimCard>
            )}

            {user?.codeforcesUsername && (
              <AnimCard delay={0.1} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-blue-500" />
                  <h4 className="font-semibold text-white">Codeforces Contest Rating</h4>
                </div>
                <AnimatedChart>
                  {(isVisible) => (
                    <RatingChart data={cfContest?.data || []} platform="codeforces" isVisible={isVisible} />
                  )}
                </AnimatedChart>
              </AnimCard>
            )}
          </div>

          {/* Heatmaps */}
          <div className="grid grid-cols-1 gap-6">
            {user?.leetcodeUsername && (
              <AnimCard delay={0} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CalendarDays className="w-5 h-5 text-yellow-500" />
                  <h4 className="font-semibold text-white">LeetCode Submission Activity</h4>
                </div>
                <Heatmap data={lcHeatmap?.data || {}} platform="leetcode" />
              </AnimCard>
            )}

            {user?.codeforcesUsername && (
              <AnimCard delay={0.1} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CalendarDays className="w-5 h-5 text-blue-500" />
                  <h4 className="font-semibold text-white">Codeforces Submission Activity</h4>
                </div>
                <Heatmap data={cfHeatmap?.data || {}} platform="codeforces" />
              </AnimCard>
            )}
          </div>
        </section>
      )}

      {/* ═══════════════ GitHub Section ═══════════════ */}
      {hasGithub && (
        <section>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-3 mb-6"
          >
            <GitCommit className="w-6 h-6 text-emerald-500" />
            <h3 className="text-xl font-semibold text-white">Developer Activity</h3>
          </motion.div>

          {/* GitHub Stats Card */}
          <AnimCard delay={0} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-emerald-500 text-lg">🐙</span>
              <h4 className="font-semibold text-white">GitHub</h4>
              <span className="text-xs text-slate-500 ml-auto">@{user?.githubUsername}</span>
            </div>
            {ghLoading ? <SkeletonCard /> : ghStats?.data ? (
              <div className="space-y-4">
                {ghStats.data.avatarUrl && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                    className="flex items-center gap-4 mb-4"
                  >
                    <img src={ghStats.data.avatarUrl} alt="avatar" className="w-12 h-12 rounded-full border-2 border-slate-700" />
                    <p className="text-slate-300 text-sm">{ghStats.data.bio || 'No bio set'}</p>
                  </motion.div>
                )}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Repos', value: ghStats.data.publicRepos, icon: null, color: 'text-white' },
                    { label: 'Stars', value: ghStats.data.totalStars, icon: <Star className="w-4 h-4 text-yellow-400 mx-auto mb-1" />, color: 'text-white' },
                    { label: 'Followers', value: ghStats.data.followers, icon: <Users className="w-4 h-4 text-blue-400 mx-auto mb-1" />, color: 'text-white' },
                    { label: 'Forks', value: ghStats.data.totalForks, icon: <GitFork className="w-4 h-4 text-emerald-400 mx-auto mb-1" />, color: 'text-white' },
                  ].map((item, i) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, y: 20, scale: 0.8 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ type: 'spring', stiffness: 150, delay: 0.1 * i }}
                      className="bg-slate-950 p-4 rounded-xl text-center"
                    >
                      {item.icon}
                      <p className="text-slate-400 text-xs mb-1">{item.label}</p>
                      <CountUp end={item.value} duration={1.2 + i * 0.2} className="text-2xl font-bold text-white" />
                    </motion.div>
                  ))}
                </div>
                {ghStats.data.topLanguages && Object.keys(ghStats.data.topLanguages).length > 0 && (
                  <div className="border-t border-slate-800 pt-4">
                    <p className="text-slate-400 text-sm mb-2">Top Languages</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(ghStats.data.topLanguages)
                        .sort(([, a]: any, [, b]: any) => b - a)
                        .slice(0, 6)
                        .map(([lang, count], i) => (
                          <motion.span
                            key={lang}
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.05 * i }}
                            className="bg-slate-800 text-slate-300 px-3 py-1 rounded-full text-xs"
                          >
                            {lang} ({count as number})
                          </motion.span>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            ) : <p className="text-slate-500 text-sm">Could not load GitHub stats.</p>}
          </AnimCard>

          {/* GitHub Contribution Heatmap */}
          <AnimCard delay={0.1} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays className="w-5 h-5 text-emerald-500" />
              <h4 className="font-semibold text-white">GitHub Contribution Activity</h4>
            </div>
            <Heatmap data={ghHeatmap?.data || {}} platform="github" />
          </AnimCard>
        </section>
      )}

      {/* ═══════════════ Unified Activity Feed ═══════════════ */}
      {(hasCP || hasGithub) && (
        <section className="mt-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-3 mb-6"
          >
            <CalendarDays className="w-6 h-6 text-purple-500" />
            <h3 className="text-xl font-semibold text-white">Unified Activity Feed</h3>
            <span className="text-xs text-slate-500 ml-auto">Recent activity across all platforms</span>
          </motion.div>
          <ActivityFeed data={feedData?.data || null} isLoading={feedLoading} />
        </section>
      )}
    </div>
  );
}
