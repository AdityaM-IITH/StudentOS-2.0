import { motion } from 'framer-motion';
import { Code2, Trophy, GitCommit, GitPullRequest, Plus, AlertCircle } from 'lucide-react';

interface ActivityItem {
  platform: 'leetcode' | 'codeforces' | 'github';
  type: string;
  title: string;
  detail: string;
  date: string;
  timestamp: number;
}

interface Props {
  data: ActivityItem[] | null;
  isLoading: boolean;
}

const platformConfig = {
  leetcode: {
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/30',
    dot: 'bg-yellow-500',
    label: 'LeetCode',
  },
  codeforces: {
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    dot: 'bg-blue-500',
    label: 'Codeforces',
  },
  github: {
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    dot: 'bg-emerald-500',
    label: 'GitHub',
  },
};

const getIcon = (platform: string, type: string) => {
  if (platform === 'leetcode') return <Code2 className="w-4 h-4" />;
  if (platform === 'codeforces' && type === 'contest') return <Trophy className="w-4 h-4" />;
  if (platform === 'codeforces') return <Code2 className="w-4 h-4" />;
  if (platform === 'github' && type === 'pr') return <GitPullRequest className="w-4 h-4" />;
  if (platform === 'github' && type === 'create') return <Plus className="w-4 h-4" />;
  if (platform === 'github' && type === 'issue') return <AlertCircle className="w-4 h-4" />;
  return <GitCommit className="w-4 h-4" />;
};

const timeAgo = (dateStr: string): string => {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;

  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w ago`;

  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export default function ActivityFeed({ data, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 animate-pulse">
        <div className="h-6 bg-slate-800 rounded w-1/3 mb-6"></div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-slate-800"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                <div className="h-3 bg-slate-800 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
        <p className="text-slate-500 text-sm">No recent activity to show.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div className="space-y-1">
        {data.map((item, index) => {
          const cfg = platformConfig[item.platform];
          return (
            <motion.div
              key={`${item.timestamp}-${index}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className="flex gap-4 group"
            >
              {/* Timeline line + dot */}
              <div className="flex flex-col items-center">
                <div className={`w-2.5 h-2.5 rounded-full mt-2 ${cfg.dot} ring-4 ring-slate-900`} />
                {index < data.length - 1 && (
                  <div className="w-px flex-1 bg-slate-800 my-1" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 pb-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider ${cfg.bg} ${cfg.color}`}>
                        {getIcon(item.platform, item.type)}
                        {cfg.label}
                      </span>
                      {item.type === 'contest' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider bg-purple-500/10 text-purple-400">
                          Contest
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-white font-medium truncate mt-1">
                      {item.title}
                    </p>
                    {item.detail && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {item.detail}
                      </p>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-600 whitespace-nowrap mt-1">
                    {timeAgo(item.date)}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
