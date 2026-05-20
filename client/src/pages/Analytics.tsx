import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import apiClient from '../api/client';
import { useAuthStore } from '../store/useAuthStore';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend,
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3, Target, TrendingUp, TrendingDown, Minus,
  Trophy, Zap, Clock, Brain, Crosshair, Flame, Award,
} from 'lucide-react';
import CountUp from '../components/CountUp';
import AnimatedChart from '../components/AnimatedChart';

const fetchAnalytics = async (endpoint: string) => {
  const { data } = await apiClient.get(endpoint);
  return data;
};

// Glow-enabled card wrapper with cursor-tracking radial gradient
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
      viewport={{ once: true, margin: '-60px' }}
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

export default function Analytics() {
  const user = useAuthStore((state) => state.user);

  const params = new URLSearchParams();
  if (user?.leetcodeUsername) params.set('lc', user.leetcodeUsername);
  if (user?.codeforcesUsername) params.set('cf', user.codeforcesUsername);

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics', user?.leetcodeUsername, user?.codeforcesUsername],
    queryFn: () => fetchAnalytics(`/analytics?${params.toString()}`),
    enabled: !!(user?.leetcodeUsername || user?.codeforcesUsername),
    retry: 1,
  });

  const d = analytics?.data;

  // Tab toggle states for compact chart layout
  const [chartView, setChartView] = useState<'radar' | 'bar'>('radar');
  const [activityView, setActivityView] = useState<'time' | 'prediction'>('time');

  if (isLoading) {
    return (
      <div className="p-8">
        <h2 className="text-3xl font-bold text-white mb-8">📊 Deeper Analytics</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 animate-pulse h-72" />
          ))}
        </div>
      </div>
    );
  }

  if (!d) {
    return (
      <div className="p-8 text-center">
        <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <h3 className="text-xl text-white font-semibold mb-2">No Analytics Available</h3>
        <p className="text-slate-400">Link your LeetCode or Codeforces account in Settings first.</p>
      </div>
    );
  }

  const trendIcon = (trend: string) => {
    if (trend === 'up') return <TrendingUp className="w-5 h-5 text-emerald-400" />;
    if (trend === 'down') return <TrendingDown className="w-5 h-5 text-red-400" />;
    return <Minus className="w-5 h-5 text-slate-400" />;
  };

  const hourLabel = (h: number) => {
    if (h === 0) return '12 AM';
    if (h < 12) return `${h} AM`;
    if (h === 12) return '12 PM';
    return `${h - 12} PM`;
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
          <BarChart3 className="w-8 h-8 text-purple-400" />
          <h2 className="text-3xl font-bold text-white">Deeper Analytics</h2>
        </div>
        <p className="text-slate-400">Deep dive into your coding patterns, strengths, and areas to improve.</p>
      </motion.header>

      {/* ═══════════════ Weekly Target ═══════════════ */}
      {d.weeklyTarget && (
        <GlowSection className="mb-8" rgb="139,92,246">
          <div className="flex items-center gap-2 mb-4">
            <motion.div
              initial={{ rotate: -45, scale: 0 }}
              whileInView={{ rotate: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            >
              <Crosshair className="w-6 h-6 text-purple-400" />
            </motion.div>
            <h3 className="text-lg font-semibold text-white">Your Weekly Target</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 150, delay: 0.1 }}
              className="bg-slate-950/50 rounded-xl p-4 text-center"
            >
              <Target className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
              <CountUp end={d.weeklyTarget.weeklyProblems} className="text-3xl font-bold text-white" />
              <p className="text-xs text-slate-400 mt-1">Problems / Week</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 150, delay: 0.2 }}
              className="bg-slate-950/50 rounded-xl p-4 text-center"
            >
              <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <CountUp end={d.weeklyTarget.contestsTarget} className="text-3xl font-bold text-white" />
              <p className="text-xs text-slate-400 mt-1">Contests / Week</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-slate-950/50 rounded-xl p-4 flex items-center"
            >
              <div>
                <Brain className="w-5 h-5 text-purple-400 mb-1" />
                <p className="text-sm text-slate-300">{d.weeklyTarget.focus}</p>
              </div>
            </motion.div>
          </div>

          {/* Weak/Strong areas with stagger */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4"
          >
            {d.weeklyTarget.weakAreas?.length > 0 && (
              <div className="bg-slate-950/40 rounded-xl p-4">
                <p className="text-xs text-red-400 mb-2">⚠️ Weak Areas</p>
                <div className="flex flex-wrap gap-2">
                  {d.weeklyTarget.weakAreas.map((a: string, i: number) => (
                    <motion.span
                      key={a}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      className="bg-red-500/10 text-red-400 px-3 py-1 rounded-full text-xs"
                    >
                      {a}
                    </motion.span>
                  ))}
                </div>
              </div>
            )}
            {d.weeklyTarget.strongAreas?.length > 0 && (
              <div className="bg-slate-950/40 rounded-xl p-4">
                <p className="text-xs text-emerald-400 mb-2">💪 Strong Areas</p>
                <div className="flex flex-wrap gap-2">
                  {d.weeklyTarget.strongAreas.map((a: string, i: number) => (
                    <motion.span
                      key={a}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-xs"
                    >
                      {a}
                    </motion.span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </GlowSection>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ═══════════════ Problem Distribution (Radar ↔ Bar Toggle) ═══════════════ */}
        {(d.radarData?.length > 0 || d.tagBreakdown?.length > 0) && (
          <GlowSection delay={0} rgb="99,102,241">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-indigo-400" />
                <h4 className="font-semibold text-white">Problem Distribution</h4>
              </div>
              <div className="flex bg-slate-950 rounded-lg p-0.5">
                <button
                  onClick={() => setChartView('radar')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    chartView === 'radar' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Skill Balance
                </button>
                <button
                  onClick={() => setChartView('bar')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    chartView === 'bar' ? 'bg-slate-800 text-yellow-400' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Tag Breakdown
                </button>
              </div>
            </div>
            <AnimatePresence mode="wait">
              {chartView === 'radar' && d.radarData?.length > 0 ? (
                <motion.div
                  key="radar"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <AnimatedChart className="h-72">
                    {(isVisible) => (
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={d.radarData}>
                          <PolarGrid stroke="rgba(51,65,85,0.25)" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                          <PolarRadiusAxis tick={{ fill: '#475569', fontSize: 10 }} />
                          <Radar
                            name="LeetCode"
                            dataKey="leetcode"
                            stroke="#f59e0b"
                            fill="#f59e0b"
                            fillOpacity={isVisible ? 0.2 : 0}
                            isAnimationActive={isVisible}
                            animationBegin={0}
                            animationDuration={1200}
                            animationEasing="ease-out"
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    )}
                  </AnimatedChart>
                </motion.div>
              ) : chartView === 'bar' && d.tagBreakdown?.length > 0 ? (
                <motion.div
                  key="bar"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <AnimatedChart className="h-72">
                    {(isVisible) => (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={d.tagBreakdown.slice(0, 12)} layout="vertical" margin={{ left: 80 }}>
                          <CartesianGrid strokeDasharray="4 6" stroke="rgba(51,65,85,0.25)" />
                          <XAxis type="number" stroke="#64748b" fontSize={11} />
                          <YAxis type="category" dataKey="tag" stroke="#64748b" fontSize={11} width={75} />
                          <Tooltip
                            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                            labelStyle={{ color: '#fff' }}
                          />
                          <Bar
                            dataKey="count"
                            fill="#f59e0b"
                            radius={[0, 4, 4, 0]}
                            isAnimationActive={isVisible}
                            animationBegin={0}
                            animationDuration={1000}
                            animationEasing="ease-out"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </AnimatedChart>
                </motion.div>
              ) : (
                <p className="text-slate-500 text-sm text-center py-8">No data available for this view.</p>
              )}
            </AnimatePresence>
          </GlowSection>
        )}

        {/* ═══════════════ Activity & Prediction (Time ↔ Prediction Toggle) ═══════════════ */}
        {(d.timeOfDay || d.ratingPrediction) && (
          <GlowSection delay={0.08} rgb="6,182,212">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                {activityView === 'time' ? (
                  <Clock className="w-5 h-5 text-cyan-400" />
                ) : (
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                )}
                <h4 className="font-semibold text-white">
                  {activityView === 'time' ? 'Productivity by Hour' : 'Rating Prediction'}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                {activityView === 'time' && d.peakHour && (
                  <span className="bg-cyan-500/10 text-cyan-400 px-3 py-1 rounded-full text-xs">
                    Peak: {d.peakHour.label}
                  </span>
                )}
                <div className="flex bg-slate-950 rounded-lg p-0.5">
                  <button
                    onClick={() => setActivityView('time')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      activityView === 'time' ? 'bg-slate-800 text-cyan-400' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Activity
                  </button>
                  <button
                    onClick={() => setActivityView('prediction')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      activityView === 'prediction' ? 'bg-slate-800 text-emerald-400' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Prediction
                  </button>
                </div>
              </div>
            </div>
            <AnimatePresence mode="wait">
              {activityView === 'time' && d.timeOfDay ? (
                <motion.div
                  key="time"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <AnimatedChart className="h-72">
                    {(isVisible) => (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={d.timeOfDay} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="4 6" stroke="rgba(51,65,85,0.25)" />
                          <XAxis
                            dataKey="hour"
                            stroke="#64748b"
                            fontSize={10}
                            tickFormatter={hourLabel}
                            interval={2}
                          />
                          <YAxis stroke="#64748b" fontSize={11} />
                          <Tooltip
                            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                            labelFormatter={(h) => hourLabel(h as number)}
                          />
                          <Legend />
                          <Bar
                            dataKey="leetcode"
                            name="LeetCode"
                            fill="#f59e0b"
                            radius={[2, 2, 0, 0]}
                            isAnimationActive={isVisible}
                            animationBegin={0}
                            animationDuration={800}
                            animationEasing="ease-out"
                          />
                          <Bar
                            dataKey="codeforces"
                            name="Codeforces"
                            fill="#3b82f6"
                            radius={[2, 2, 0, 0]}
                            isAnimationActive={isVisible}
                            animationBegin={200}
                            animationDuration={800}
                            animationEasing="ease-out"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </AnimatedChart>
                </motion.div>
              ) : activityView === 'prediction' ? (
                <motion.div
                  key="prediction"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  {d.ratingPrediction?.codeforces?.prediction && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-blue-400 text-sm font-medium">Codeforces</span>
                        {trendIcon(d.ratingPrediction.codeforces.prediction.trend)}
                        <span className="text-xs text-slate-500">
                          ({d.ratingPrediction.codeforces.prediction.ratePerContest >= 0 ? '+' : ''}
                          {d.ratingPrediction.codeforces.prediction.ratePerContest}/contest)
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-3 text-center">
                        {[
                          { label: 'Current', value: d.ratingPrediction.codeforces.prediction.current, color: 'text-white' },
                          { label: '30 days', value: d.ratingPrediction.codeforces.prediction.in30Days, color: 'text-blue-400' },
                          { label: '60 days', value: d.ratingPrediction.codeforces.prediction.in60Days, color: 'text-blue-400' },
                          { label: '90 days', value: d.ratingPrediction.codeforces.prediction.in90Days, color: 'text-blue-400' },
                        ].map((item, i) => (
                          <motion.div
                            key={item.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * i, duration: 0.4 }}
                            className="bg-slate-950 rounded-lg p-3"
                          >
                            <p className="text-xs text-slate-400">{item.label}</p>
                            <CountUp end={item.value} duration={1.2 + i * 0.3} className={`text-lg font-bold ${item.color}`} />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {d.ratingPrediction?.leetcode?.prediction && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-yellow-400 text-sm font-medium">LeetCode</span>
                        {trendIcon(d.ratingPrediction.leetcode.prediction.trend)}
                        <span className="text-xs text-slate-500">
                          ({d.ratingPrediction.leetcode.prediction.ratePerContest >= 0 ? '+' : ''}
                          {d.ratingPrediction.leetcode.prediction.ratePerContest}/contest)
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-3 text-center">
                        {[
                          { label: 'Current', value: d.ratingPrediction.leetcode.prediction.current, color: 'text-white' },
                          { label: '30 days', value: d.ratingPrediction.leetcode.prediction.in30Days, color: 'text-yellow-400' },
                          { label: '60 days', value: d.ratingPrediction.leetcode.prediction.in60Days, color: 'text-yellow-400' },
                          { label: '90 days', value: d.ratingPrediction.leetcode.prediction.in90Days, color: 'text-yellow-400' },
                        ].map((item, i) => (
                          <motion.div
                            key={item.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * i, duration: 0.4 }}
                            className="bg-slate-950 rounded-lg p-3"
                          >
                            <p className="text-xs text-slate-400">{item.label}</p>
                            <CountUp end={item.value} duration={1.2 + i * 0.3} className={`text-lg font-bold ${item.color}`} />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!d.ratingPrediction?.codeforces?.prediction && !d.ratingPrediction?.leetcode?.prediction && (
                    <p className="text-slate-500 text-sm text-center py-4">
                      Need at least 3 contests to generate predictions.
                    </p>
                  )}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </GlowSection>
        )}
      </div>

      {/* ═══════════════ Personal Bests ═══════════════ */}
      {d.personalBests && Object.keys(d.personalBests).length > 0 && (
        <GlowSection delay={0.05} className="mt-6" rgb="234,179,8">
          <div className="flex items-center gap-2 mb-4">
            <motion.div
              initial={{ rotate: -180, scale: 0 }}
              whileInView={{ rotate: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            >
              <Award className="w-5 h-5 text-yellow-400" />
            </motion.div>
            <h4 className="font-semibold text-white">Personal Bests</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {d.personalBests.bestCFContestRank && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5, rotate: -5 }}
                whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 150, delay: 0.1 }}
                className="bg-slate-950 rounded-xl p-4 text-center"
              >
                <Trophy className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
                <span className="text-2xl font-bold text-white">#</span>
                <CountUp end={d.personalBests.bestCFContestRank.rank} className="text-2xl font-bold text-white" />
                <p className="text-xs text-slate-400 mt-1">Best CF Contest Rank</p>
                <p className="text-[10px] text-slate-600 mt-0.5 truncate">{d.personalBests.bestCFContestRank.contest}</p>
              </motion.div>
            )}
            {d.personalBests.peakCFRating && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5, rotate: 5 }}
                whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 150, delay: 0.2 }}
                className="bg-slate-950 rounded-xl p-4 text-center"
              >
                <TrendingUp className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                <CountUp end={d.personalBests.peakCFRating} className="text-2xl font-bold text-white" />
                <p className="text-xs text-slate-400 mt-1">Peak CF Rating</p>
              </motion.div>
            )}
            {d.personalBests.mostCFProblemsInDay && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5, rotate: -5 }}
                whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 150, delay: 0.3 }}
                className="bg-slate-950 rounded-xl p-4 text-center"
              >
                <Flame className="w-6 h-6 text-orange-400 mx-auto mb-2" />
                <CountUp end={d.personalBests.mostCFProblemsInDay.count} className="text-2xl font-bold text-white" />
                <p className="text-xs text-slate-400 mt-1">Most Problems in a Day</p>
                <p className="text-[10px] text-slate-600 mt-0.5">{d.personalBests.mostCFProblemsInDay.date}</p>
              </motion.div>
            )}
          </div>
        </GlowSection>
      )}
    </div>
  );
}
