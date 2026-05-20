import { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import apiClient from '../api/client';
import { Settings as SettingsIcon, Save, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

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
    },
    {
      label: 'Codeforces Username',
      value: codeforces,
      setter: setCodeforces,
      placeholder: 'e.g. tourist',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      icon: '🏆',
    },
    {
      label: 'GitHub Username',
      value: github,
      setter: setGithub,
      placeholder: 'e.g. torvalds',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      icon: '🐙',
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
          <motion.div
            key={platform.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
          >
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
          </motion.div>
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
