import { motion } from 'framer-motion';
import { Flame, Trophy, Calendar, Zap, CheckCircle, XCircle } from 'lucide-react';

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  activeToday: boolean;
  platformBreakdown: {
    leetcode: number;
    codeforces: number;
    github: number;
  };
}

interface Props {
  data: StreakData | null;
  isLoading: boolean;
}

export default function StreakTracker({ data, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 animate-pulse">
        <div className="h-6 bg-slate-800 rounded w-1/3 mb-6"></div>
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-slate-800 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const total = data.platformBreakdown.leetcode + data.platformBreakdown.codeforces + data.platformBreakdown.github;
  const lcPercent = total > 0 ? (data.platformBreakdown.leetcode / total) * 100 : 0;
  const cfPercent = total > 0 ? (data.platformBreakdown.codeforces / total) * 100 : 0;
  const ghPercent = total > 0 ? (data.platformBreakdown.github / total) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 border border-slate-800 rounded-2xl p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-500/10 rounded-lg">
            <Flame className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Coding Streak</h3>
            <p className="text-xs text-slate-400">Combined across all platforms</p>
          </div>
        </div>

        {/* Today Status Badge */}
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
          data.activeToday
            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
            : 'bg-red-500/10 text-red-400 border border-red-500/30'
        }`}>
          {data.activeToday ? (
            <><CheckCircle className="w-3.5 h-3.5" /> Coded Today</>
          ) : (
            <><XCircle className="w-3.5 h-3.5" /> Not Yet Today</>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-950 rounded-xl p-4 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent" />
          <Flame className="w-5 h-5 text-orange-500 mx-auto mb-2" />
          <p className="text-3xl font-bold text-white">{data.currentStreak}</p>
          <p className="text-xs text-slate-400 mt-1">Current Streak</p>
        </div>

        <div className="bg-slate-950 rounded-xl p-4 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent" />
          <Trophy className="w-5 h-5 text-yellow-500 mx-auto mb-2" />
          <p className="text-3xl font-bold text-white">{data.longestStreak}</p>
          <p className="text-xs text-slate-400 mt-1">Longest Streak</p>
        </div>

        <div className="bg-slate-950 rounded-xl p-4 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent" />
          <Calendar className="w-5 h-5 text-blue-500 mx-auto mb-2" />
          <p className="text-3xl font-bold text-white">{data.totalActiveDays}</p>
          <p className="text-xs text-slate-400 mt-1">Active Days</p>
        </div>

        <div className="bg-slate-950 rounded-xl p-4 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent" />
          <Zap className="w-5 h-5 text-purple-500 mx-auto mb-2" />
          <p className="text-3xl font-bold text-white">{total.toLocaleString()}</p>
          <p className="text-xs text-slate-400 mt-1">Total Submissions</p>
        </div>
      </div>

      {/* Platform Breakdown Bar */}
      <div>
        <p className="text-xs text-slate-400 mb-2">Platform Breakdown</p>
        <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden flex">
          {lcPercent > 0 && (
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${lcPercent}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-yellow-500"
              title={`LeetCode: ${data.platformBreakdown.leetcode}`}
            />
          )}
          {cfPercent > 0 && (
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${cfPercent}%` }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
              className="h-full bg-blue-500"
              title={`Codeforces: ${data.platformBreakdown.codeforces}`}
            />
          )}
          {ghPercent > 0 && (
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${ghPercent}%` }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
              className="h-full bg-emerald-500"
              title={`GitHub: ${data.platformBreakdown.github}`}
            />
          )}
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-yellow-500" />
            LC: {data.platformBreakdown.leetcode.toLocaleString()}
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            CF: {data.platformBreakdown.codeforces.toLocaleString()}
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            GH: {data.platformBreakdown.github.toLocaleString()}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
