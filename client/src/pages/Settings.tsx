import { useState, useCallback } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import apiClient from '../api/client';
import { Settings as SettingsIcon, Save, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

// Cursor-tracking glow card
const GlowInput = ({ children, rgb = '148,163,184' }: {
  children: React.ReactNode; rgb?: string;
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative overflow-hidden rounded-2xl p-6"
      style={{
        background: hovered
          ? `radial-gradient(600px circle at ${pos.x}% ${pos.y}%, rgba(${rgb},0.12), rgba(15,23,42,1) 50%)`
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

export default function Settings() {
  const { user, updateUser } = useAuthStore();

  const [leetcode, setLeetcode] = useState(user?.leetcodeUsername || '');
  const [codeforces, setCodeforces] = useState(user?.codeforcesUsername || '');
  const [github, setGithub] = useState(user?.githubUsername || '');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSaved(false);

    const ghRegex = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
    if (github && !ghRegex.test(github)) {
      setError('Please enter a valid GitHub username');
      setLoading(false);
      return;
    }
    
    const cfRegex = /^[a-zA-Z0-9_-]{3,24}$/;
    if (codeforces && !cfRegex.test(codeforces)) {
      setError('Please enter a valid Codeforces username');
      setLoading(false);
      return;
    }

    try {
      const response = await apiClient.put('/auth/profile', {
        leetcodeUsername: leetcode,
        codeforcesUsername: codeforces,
        githubUsername: github,
      });

      updateUser(response.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const platforms = [
    {
      label: 'LeetCode Username',
      value: leetcode,
      setter: setLeetcode,
      placeholder: 'e.g. rajkumar0932',
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10',
      icon: '⚡',
      rgb: '245,158,11',
    },
    {
      label: 'Codeforces Username',
      value: codeforces,
      setter: setCodeforces,
      placeholder: 'e.g. tourist',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      icon: '🏆',
      rgb: '59,130,246',
    },
    {
      label: 'GitHub Username',
      value: github,
      setter: setGithub,
      placeholder: 'e.g. torvalds',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      icon: '🐙',
      rgb: '16,185,129',
    },
  ];

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <SettingsIcon className="w-8 h-8 text-slate-400" />
          <h2 className="text-3xl font-bold text-white">Settings</h2>
        </div>
        <p className="text-slate-400">
          Link your competitive programming and developer accounts to see your stats on the dashboard.
        </p>
      </header>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      {saved && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 p-3 rounded-lg mb-6 text-sm flex items-center gap-2"
        >
          <CheckCircle className="w-4 h-4" />
          Settings saved successfully! Your dashboard will update shortly.
        </motion.div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {platforms.map((platform) => (
          <GlowInput key={platform.label} rgb={platform.rgb}>
            <label className="flex items-center gap-3 text-sm font-medium text-slate-300 mb-3">
              <span className={`text-lg ${platform.bgColor} p-2 rounded-lg`}>
                {platform.icon}
              </span>
              <span className={platform.color}>{platform.label}</span>
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              value={platform.value}
              onChange={(e) => platform.setter(e.target.value)}
              placeholder={platform.placeholder}
            />
          </GlowInput>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Save className="w-5 h-5" />
          {loading ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
