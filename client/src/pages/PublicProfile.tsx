import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import CountUp from '../components/CountUp';
import { Trophy, Target, Star, Award, Calendar, ExternalLink } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const fetchProfile = async (username: string) => {
  const res = await fetch(`${API_URL}/social/profile/${username}`);
  if (!res.ok) throw new Error('Profile not found');
  const data = await res.json();
  return data;
};

const rarityColors = {
  common: 'bg-slate-500/10 border-slate-500/30 text-slate-300',
  rare: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
  epic: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
  legendary: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
};

export default function PublicProfile() {
  const { username } = useParams<{ username: string }>();

  const { data: profile, isLoading, isError } = useQuery({
    queryKey: ['public-profile', username],
    queryFn: () => fetchProfile(username!),
    enabled: !!username,
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-20 h-20 bg-slate-800 rounded-full mx-auto mb-4" />
          <div className="h-6 bg-slate-800 rounded w-40 mx-auto mb-2" />
          <div className="h-4 bg-slate-800 rounded w-60 mx-auto" />
        </div>
      </div>
    );
  }

  if (isError || !profile?.data) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-center p-8">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">404</h1>
          <p className="text-slate-400">Profile not found for "{username}"</p>
        </div>
      </div>
    );
  }

  const d = profile.data;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Hero Header */}
      <div className="bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-transparent pt-16 pb-12">
        <div className="max-w-3xl mx-auto text-center px-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl font-bold"
          >
            {d.name.charAt(0).toUpperCase()}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl font-bold mb-1"
          >
            {d.name}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center gap-4 text-sm text-slate-400 mb-1"
          >
            {d.leetcodeUsername && (
              <a href={`https://leetcode.com/u/${d.leetcodeUsername}`} target="_blank" rel="noopener"
                className="hover:text-yellow-400 transition-colors flex items-center gap-1">
                ⚡ {d.leetcodeUsername} <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {d.codeforcesUsername && (
              <a href={`https://codeforces.com/profile/${d.codeforcesUsername}`} target="_blank" rel="noopener"
                className="hover:text-blue-400 transition-colors flex items-center gap-1">
                🏆 {d.codeforcesUsername} <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {d.githubUsername && (
              <a href={`https://github.com/${d.githubUsername}`} target="_blank" rel="noopener"
                className="hover:text-emerald-400 transition-colors flex items-center gap-1">
                🐙 {d.githubUsername} <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-xs text-slate-600"
          >
            <Calendar className="w-3 h-3 inline mr-1" />
            Member since {new Date(d.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </motion.p>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-3xl mx-auto px-6 -mt-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <Target className="w-5 h-5 text-purple-400 mx-auto mb-2" />
            <CountUp end={d.stats.totalSolved} className="text-2xl font-bold" />
            <p className="text-xs text-slate-400 mt-1">Total Solved</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <Star className="w-5 h-5 text-yellow-400 mx-auto mb-2" />
            <CountUp end={d.stats.lcSolved} className="text-2xl font-bold" />
            <p className="text-xs text-slate-400 mt-1">LeetCode</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <Trophy className="w-5 h-5 text-blue-400 mx-auto mb-2" />
            <CountUp end={d.stats.cfRating} className="text-2xl font-bold" />
            <p className="text-xs text-slate-400 mt-1">CF Rating</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <Target className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
            <CountUp end={d.stats.cfSolved} className="text-2xl font-bold" />
            <p className="text-xs text-slate-400 mt-1">CF Solved</p>
          </div>
        </motion.div>

        {/* Badges */}
        {d.badges && d.badges.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8"
          >
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-yellow-400" />
              <h3 className="font-semibold">Earned Badges ({d.badges.length})</h3>
            </div>
            <div className="flex flex-wrap gap-3">
              {d.badges.map((badge: any, i: number) => (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', delay: 0.5 + i * 0.05 }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${rarityColors[badge.rarity as keyof typeof rarityColors]}`}
                >
                  <span className="text-xl">{badge.icon}</span>
                  <span className="text-xs font-medium">{badge.title}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Footer */}
        <div className="text-center pb-12">
          <p className="text-xs text-slate-600">
            Powered by Dashboard V2 · <a href="/" className="text-blue-400 hover:underline">Create your own dashboard</a>
          </p>
        </div>
      </div>
    </div>
  );
}
