import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';
import { useAuthStore } from '../store/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from '../components/CountUp';
import {
  Users, UserPlus, Trash2, Crown, Award, Share2,
  Copy, Check, Star, GitFork
} from 'lucide-react';

const fetchData = async (endpoint: string) => {
  const { data } = await apiClient.get(endpoint);
  return data;
};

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

// Cursor-tracking glow card
const GlowSection = ({ children, delay = 0, className = '', rgb = '148,163,184' }: {
  children: React.ReactNode; delay?: number; className?: string; rgb?: string;
}) => {
  const [hovered, setHovered] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden rounded-2xl p-6 ${className}`}
      style={{
        background: hovered
          ? `radial-gradient(700px circle at ${pos.x}% ${pos.y}%, rgba(${rgb},0.12), rgba(15,23,42,1) 50%)`
          : '#0f172a',
        border: hovered
          ? `1px solid rgba(${rgb},0.35)`
          : '1px solid rgb(30,41,59)',
        boxShadow: hovered
          ? `0 0 25px rgba(${rgb},0.1), 0 0 50px rgba(${rgb},0.04)`
          : 'none',
        transition: 'border-color 0.4s ease, box-shadow 0.4s ease',
      }}
    >
      {children}
    </motion.div>
  );
};

const rarityColors = {
  common: { bg: 'bg-slate-500/10', border: 'border-slate-500/30', text: 'text-slate-300', label: 'Common' },
  rare: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400', label: 'Rare' },
  epic: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400', label: 'Epic' },
  legendary: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-400', label: 'Legendary' },
};

const rarityGlowRGB: Record<string, string> = {
  common: '148,163,184',
  rare: '59,130,246',
  epic: '168,85,247',
  legendary: '234,179,8',
};

const GlowBadge = ({ badge, index }: { badge: any; index: number }) => {
  const r = rarityColors[badge.rarity as keyof typeof rarityColors];
  const rgb = rarityGlowRGB[badge.rarity] || '148,163,184';
  const [hovered, setHovered] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }, []);

  return (
    <motion.div
      key={badge.id}
      initial={{ opacity: 0, scale: 0.8, rotate: -3 }}
      whileInView={{ opacity: badge.earned ? 1 : 0.35, scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 150, delay: index * 0.03 }}
      onMouseMove={badge.earned ? onMove : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative p-4 rounded-xl ${
        badge.earned ? '' : 'bg-slate-950 border border-slate-800 grayscale'
      } transition-all`}
      style={badge.earned ? {
        background: hovered
          ? `radial-gradient(400px circle at ${pos.x}% ${pos.y}%, rgba(${rgb},0.15), rgba(15,23,42,1) 60%)`
          : `rgba(15,23,42,1)`,
        border: hovered
          ? `1px solid rgba(${rgb},0.4)`
          : `1px solid rgba(${rgb},0.2)`,
        boxShadow: hovered
          ? `0 0 20px rgba(${rgb},0.15), 0 0 40px rgba(${rgb},0.05)`
          : `0 0 10px rgba(${rgb},0.06)`,
        transition: 'border-color 0.4s ease, box-shadow 0.4s ease',
      } : undefined}
    >
      <div className="flex items-start gap-3">
        <span className="text-3xl leading-none">{badge.icon}</span>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold ${badge.earned ? 'text-white' : 'text-slate-500'} truncate`}>
            {badge.title}
          </p>
          <p className="text-[11px] text-slate-500 leading-tight mt-1">{badge.description}</p>
        </div>
      </div>
      <span className={`absolute top-2.5 right-2.5 text-[8px] font-bold uppercase tracking-wider ${r.text}`}>
        {r.label}
      </span>
      {badge.earned && (
        <motion.div
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', delay: 0.5 + index * 0.03 }}
          className="absolute top-1 right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg"
        >
          <Check className="w-3 h-3 text-white" />
        </motion.div>
      )}
    </motion.div>
  );
};

type Platform = 'all' | 'leetcode' | 'codeforces' | 'github';

const platformTabs: { key: Platform; label: string; color: string; addLabel: string; placeholder: string }[] = [
  { key: 'all', label: 'All', color: 'text-purple-400 border-purple-400', addLabel: '', placeholder: '' },
  { key: 'leetcode', label: 'LeetCode', color: 'text-yellow-400 border-yellow-400', addLabel: 'LC Username', placeholder: 'e.g. kumarraj0932' },
  { key: 'codeforces', label: 'Codeforces', color: 'text-blue-400 border-blue-400', addLabel: 'CF Handle', placeholder: 'e.g. Raj_Gupta_' },
  { key: 'github', label: 'GitHub', color: 'text-emerald-400 border-emerald-400', addLabel: 'GH Username', placeholder: 'e.g. octocat' },
];

export default function Social() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [friendUsername, setFriendUsername] = useState('');
  const [addPlatform, setAddPlatform] = useState<'leetcode' | 'codeforces' | 'github'>('leetcode');
  const [activePlatform, setActivePlatform] = useState<Platform>('all');
  const [addError, setAddError] = useState('');
  const [addSuccess, setAddSuccess] = useState('');
  const [copied, setCopied] = useState(false);

  // ─── Queries ──────────────────────────────────────
  const { data: leaderboard, isLoading: lbLoading } = useQuery({
    queryKey: ['leaderboard', activePlatform],
    queryFn: () => fetchData(`/social/leaderboard?platform=${activePlatform}`),
    retry: 1,
  });

  const { data: badges, isLoading: badgesLoading } = useQuery({
    queryKey: ['badges'],
    queryFn: () => fetchData('/social/badges'),
    retry: 1,
  });

  // ─── Mutations ────────────────────────────────────
  const addFriendMutation = useMutation({
    mutationFn: (data: { username: string; platform: string }) => apiClient.post('/social/friends', data),
    onSuccess: (res) => {
      setAddSuccess(`Added ${res.data.friend.name}!`);
      setAddError('');
      setFriendUsername('');
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      setTimeout(() => setAddSuccess(''), 3000);
    },
    onError: (err: any) => {
      setAddError(err.response?.data?.message || 'Failed to add friend');
      setAddSuccess('');
    },
  });

  const removeFriendMutation = useMutation({
    mutationFn: (friendId: string) => apiClient.delete(`/social/friends/${friendId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    },
  });

  const profileUrl = `${window.location.origin}/u/${user?.name}`;
  const copyLink = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ─── Leaderboard column config per platform ───────
  const getColumns = (entry: any) => {
    if (activePlatform === 'leetcode') {
      return (
        <div className="text-right">
          <CountUp end={entry.lcSolved} className="text-lg font-bold text-yellow-400" />
          <p className="text-[10px] text-slate-500">problems</p>
        </div>
      );
    }
    if (activePlatform === 'codeforces') {
      return (
        <div className="flex gap-4 text-right">
          <div>
            <CountUp end={entry.cfMaxRating} className="text-lg font-bold text-blue-400" />
            <p className="text-[10px] text-slate-500">peak rating</p>
          </div>
          <div>
            <CountUp end={entry.cfSolved} className="text-sm font-semibold text-slate-300" />
            <p className="text-[10px] text-slate-500">solved</p>
          </div>
        </div>
      );
    }
    if (activePlatform === 'github') {
      return (
        <div className="flex gap-4 text-right">
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 text-yellow-400" />
            <CountUp end={entry.ghStars} className="text-sm font-bold text-white" />
          </div>
          <div className="flex items-center gap-1">
            <GitFork className="w-3 h-3 text-emerald-400" />
            <CountUp end={entry.ghRepos} className="text-sm font-bold text-white" />
          </div>
          <div>
            <CountUp end={entry.ghFollowers} className="text-sm font-semibold text-slate-300" />
            <p className="text-[10px] text-slate-500">followers</p>
          </div>
        </div>
      );
    }
    // all
    return (
      <div className="flex gap-4 text-right">
        <div>
          <CountUp end={entry.totalSolved} className="text-lg font-bold text-white" />
          <p className="text-[10px] text-slate-500">solved</p>
        </div>
        {entry.cfMaxRating > 0 && (
          <div>
            <CountUp end={entry.cfMaxRating} className="text-sm font-semibold text-blue-400" />
            <p className="text-[10px] text-slate-500">peak CF</p>
          </div>
        )}
      </div>
    );
  };

  const getSubLabel = (entry: any) => {
    if (activePlatform === 'leetcode') return entry.leetcodeUsername ? `@${entry.leetcodeUsername}` : '';
    if (activePlatform === 'codeforces') return entry.codeforcesUsername ? `@${entry.codeforcesUsername}` : '';
    if (activePlatform === 'github') return entry.githubUsername ? `@${entry.githubUsername}` : '';
    const parts = [];
    if (entry.leetcodeUsername) parts.push(`LC: @${entry.leetcodeUsername}`);
    if (entry.codeforcesUsername) parts.push(`CF: @${entry.codeforcesUsername}`);
    if (entry.githubUsername) parts.push(`GH: @${entry.githubUsername}`);
    return parts.join('  ·  ');
  };

  return (
    <div className="p-8">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <Users className="w-8 h-8 text-pink-400" />
          <h2 className="text-3xl font-bold text-white">Social & Motivation</h2>
        </div>
        <p className="text-slate-400">Compete with friends, earn badges, and share your profile.</p>
      </motion.header>

      {/* ═══════════ Public Profile Link ═══════════ */}
      <GlowSection className="mb-8" rgb="236,72,153">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Share2 className="w-5 h-5 text-pink-400" />
            <div>
              <p className="text-white font-semibold text-sm">Your Public Profile</p>
              <p className="text-slate-400 text-xs">Share this link — no login needed to view</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <code className="bg-slate-950 text-slate-300 px-3 py-1.5 rounded-lg text-xs">
              {profileUrl}
            </code>
            <button onClick={copyLink} className="p-2 bg-pink-600 hover:bg-pink-500 rounded-lg text-white transition-colors">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </GlowSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ═══════════ Friend Leaderboard ═══════════ */}
        <GlowSection delay={0} rgb="99,102,241">
          <div className="flex items-center gap-2 mb-4">
            <Crown className="w-5 h-5 text-yellow-400" />
            <h3 className="font-semibold text-white">Friend Leaderboard</h3>
          </div>

          {/* Platform Filter Tabs */}
          <div className="flex gap-1 mb-4 bg-slate-950 rounded-lg p-1">
            {platformTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActivePlatform(tab.key)}
                className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all ${
                  activePlatform === tab.key
                    ? `bg-slate-800 ${tab.color.split(' ')[0]}`
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Add Friend */}
          <div className="mb-4">
            {/* Platform selector for adding */}
            <div className="flex gap-1 mb-2">
              {(['leetcode', 'codeforces', 'github'] as const).map((p) => {
                const tab = platformTabs.find((t) => t.key === p)!;
                return (
                  <button
                    key={p}
                    onClick={() => setAddPlatform(p)}
                    className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                      addPlatform === p
                        ? `bg-slate-800 ${tab.color.split(' ')[0]}`
                        : 'text-slate-600 hover:text-slate-400'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (friendUsername.trim()) {
                  addFriendMutation.mutate({ username: friendUsername.trim(), platform: addPlatform });
                }
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={friendUsername}
                onChange={(e) => setFriendUsername(e.target.value)}
                placeholder={platformTabs.find((t) => t.key === addPlatform)?.placeholder}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 outline-none focus:border-blue-500 transition-colors"
              />
              <button
                type="submit"
                disabled={addFriendMutation.isPending}
                className="flex items-center gap-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                Add
              </button>
            </form>
          </div>

          {addError && <p className="text-red-400 text-xs mb-3">{addError}</p>}
          {addSuccess && <p className="text-emerald-400 text-xs mb-3">{addSuccess}</p>}

          {/* Leaderboard Table */}
          {lbLoading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-slate-800 rounded-lg" />)}
            </div>
          ) : leaderboard?.data?.length > 0 ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={activePlatform}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-2 max-h-[400px] overflow-y-auto pr-1"
              >
                {leaderboard.data.map((entry: any, index: number) => (
                  <motion.div
                    key={entry._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.06, duration: 0.3 }}
                    className={`flex items-center gap-3 p-3 rounded-lg ${
                      entry.isYou
                        ? 'bg-blue-500/10 border border-blue-500/20'
                        : 'bg-slate-950 hover:bg-slate-800'
                    } transition-colors`}
                  >
                    {/* Rank */}
                    <div className="w-8 text-center shrink-0">
                      {index === 0 ? (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-300 via-yellow-500 to-amber-600 flex items-center justify-center shadow-lg ring-2 ring-yellow-400/30">
                          <span className="text-xs font-bold text-yellow-950">1</span>
                        </div>
                      ) : index === 1 ? (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 via-slate-400 to-slate-500 flex items-center justify-center shadow-lg ring-2 ring-slate-300/30">
                          <span className="text-xs font-bold text-slate-800">2</span>
                        </div>
                      ) : index === 2 ? (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 via-amber-700 to-amber-900 flex items-center justify-center shadow-lg ring-2 ring-amber-500/30">
                          <span className="text-xs font-bold text-amber-100">3</span>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-sm font-mono">#{index + 1}</span>
                      )}
                    </div>

                    {/* Name */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {entry.name} {entry.isYou && <span className="text-xs text-blue-400">(You)</span>}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{getSubLabel(entry)}</p>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-3 shrink-0">
                      {getColumns(entry)}
                      {!entry.isYou && (
                        <button
                          onClick={() => removeFriendMutation.mutate(entry._id)}
                          className="p-1.5 text-slate-600 hover:text-red-400 transition-colors"
                          title="Remove friend"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          ) : (
            <p className="text-slate-500 text-sm text-center py-6">
              Add friends by their platform username to compare stats!
            </p>
          )}
        </GlowSection>

        {/* ═══════════ Badges & Achievements ═══════════ */}
        <GlowSection delay={0.1} className="lg:col-span-2" rgb="234,179,8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-400" />
              <h3 className="font-semibold text-white">Badges & Achievements</h3>
            </div>
            {badges?.data && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', delay: 0.3 }}
                className="bg-yellow-500/10 text-yellow-400 px-3 py-1 rounded-full text-xs font-medium"
              >
                {badges.data.earned}/{badges.data.total} earned
                {badges.data.cfPeakRating > 0 && (
                  <span className="ml-1 text-slate-500">· Peak: {badges.data.cfPeakRating}</span>
                )}
              </motion.span>
            )}
          </div>

          {badgesLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 animate-pulse">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <div key={i} className="h-24 bg-slate-800 rounded-xl" />)}
            </div>
          ) : badges?.data?.badges ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {badges.data.badges.map((badge: any, i: number) => (
                <GlowBadge key={badge.id} badge={badge} index={i} />
              ))}
            </div>
          ) : null}
        </GlowSection>
      </div>
    </div>
  );
}
