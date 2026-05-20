import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ContestEntry {
  date: string;
  rating: number;
  contestTitle: string;
}

interface Props {
  data: ContestEntry[];
  platform: 'leetcode' | 'codeforces';
  isVisible?: boolean;
}

const colors = {
  leetcode: { stroke: '#f59e0b', gradient: '#f59e0b30' },
  codeforces: { stroke: '#3b82f6', gradient: '#3b82f630' },
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm shadow-xl">
        <p className="text-white font-semibold">{d.contestTitle}</p>
        <p className="text-slate-400">{d.date}</p>
        <p className="text-lg font-bold" style={{ color: payload[0].stroke }}>
          Rating: {d.rating}
        </p>
      </div>
    );
  }
  return null;
};

export default function RatingChart({ data, platform, isVisible = true }: Props) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 text-sm">
        No contest history available.
      </div>
    );
  }

  const color = colors[platform];

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="date"
            stroke="#64748b"
            fontSize={11}
            tickFormatter={(val) => val.slice(5)}
          />
          <YAxis stroke="#64748b" fontSize={11} />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="rating"
            stroke={color.stroke}
            strokeWidth={2}
            dot={{ r: 3, fill: color.stroke }}
            activeDot={{ r: 6 }}
            isAnimationActive={isVisible}
            animationBegin={0}
            animationDuration={1500}
            animationEasing="ease-out"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
