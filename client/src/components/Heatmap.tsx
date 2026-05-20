import { useMemo, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface Props {
  data: Record<string, number>;
  platform: 'leetcode' | 'codeforces' | 'github';
}

const colorSchemes = {
  leetcode: ['#1e293b', '#713f12', '#a16207', '#ca8a04', '#eab308'],
  codeforces: ['#1e293b', '#1e3a5f', '#1d4ed8', '#3b82f6', '#60a5fa'],
  github: ['#1e293b', '#064e3b', '#047857', '#10b981', '#34d399'],
};

export default function Heatmap({ data, platform }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const color = colorSchemes[platform];

  const { weeks, maxCount } = useMemo(() => {
    const today = new Date();
    const days: { date: string; count: number; day: number }[] = [];

    for (let i = 364; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        count: data[dateStr] || 0,
        day: d.getDay(),
      });
    }

    const padDays = days[0]?.day || 0;
    for (let i = 0; i < padDays; i++) {
      days.unshift({ date: '', count: -1, day: i });
    }

    const weeks: typeof days[] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    const maxCount = Math.max(...days.map((d) => d.count).filter((c) => c >= 0), 1);

    return { weeks, maxCount };
  }, [data]);

  const getColor = (count: number) => {
    if (count < 0) return 'transparent';
    if (count === 0) return color[0];
    const level = Math.min(Math.ceil((count / maxCount) * 4), 4);
    return color[level];
  };

  const totalContributions = useMemo(
    () => Object.values(data).reduce((sum, c) => sum + c, 0),
    [data]
  );

  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 text-sm">
        No activity data available.
      </div>
    );
  }

  return (
    <div ref={ref}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-slate-400">
          <span className="text-white font-semibold">{totalContributions}</span> submissions in the last year
        </p>
        <div className="flex items-center gap-1 text-xs text-slate-500">
          Less
          {color.map((c, i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: c }}
            />
          ))}
          More
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="flex gap-[3px]" style={{ minWidth: 'fit-content' }}>
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((day, di) => (
                <motion.div
                  key={di}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={isInView ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                  transition={{
                    delay: Math.min(wi * 0.008 + di * 0.01, 1.2),
                    duration: 0.25,
                    ease: 'easeOut',
                  }}
                  className="w-3 h-3 rounded-sm"
                  style={{ backgroundColor: isInView ? getColor(day.count) : color[0] }}
                  title={day.date ? `${day.date}: ${day.count} submissions` : ''}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
