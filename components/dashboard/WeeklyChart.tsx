"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import { format, parseISO } from "date-fns";

interface WeeklyResult {
  weekStart: string;
  totalPosts: number;
  targetPosts: number;
  won: boolean;
  followersGained: number;
}

interface WeeklyChartProps {
  results: WeeklyResult[];
  challengeTarget?: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="glass-bright rounded-xl p-3 border border-purple-500/20 text-xs">
      <p className="font-mono text-white/60 mb-1.5">{label}</p>
      <p className={`font-display font-bold text-base ${d.won ? "text-cyan-400" : "text-red-400"}`}>
        {d.totalPosts} posts {d.won ? "✓" : "✗"}
      </p>
      <p className="text-white/40">Target: {d.targetPosts}</p>
      {d.followersGained !== 0 && (
        <p className={d.followersGained > 0 ? "text-green-400" : "text-red-400"}>
          {d.followersGained > 0 ? "+" : ""}{d.followersGained?.toLocaleString()} followers
        </p>
      )}
    </div>
  );
};

export function WeeklyChart({ results, challengeTarget }: WeeklyChartProps) {
  if (!results || results.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-white/30 text-sm font-mono">
        No weekly data yet
      </div>
    );
  }

  const data = [...results]
    .reverse()
    .slice(-8)
    .map((r) => ({
      week: format(new Date(r.weekStart), "MMM d"),
      totalPosts: r.totalPosts,
      targetPosts: r.targetPosts,
      won: r.won,
      followersGained: r.followersGained,
    }));

  const target = challengeTarget || data[0]?.targetPosts || 4;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis
          dataKey="week"
          tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11, fontFamily: "var(--font-mono)" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11, fontFamily: "var(--font-mono)" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(168,85,247,0.05)" }} />
        <ReferenceLine
          y={target}
          stroke="rgba(168,85,247,0.4)"
          strokeDasharray="4 4"
          label={{ value: "target", fill: "rgba(168,85,247,0.6)", fontSize: 10, fontFamily: "var(--font-mono)" }}
        />
        <Bar dataKey="totalPosts" radius={[6, 6, 0, 0]} maxBarSize={40}>
          {data.map((entry, index) => (
            <Cell
              key={index}
              fill={entry.won ? "url(#winGradient)" : "url(#loseGradient)"}
            />
          ))}
        </Bar>
        <defs>
          <linearGradient id="winGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.7} />
          </linearGradient>
          <linearGradient id="loseGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" stopOpacity={0.7} />
            <stop offset="100%" stopColor="#7f1d1d" stopOpacity={0.5} />
          </linearGradient>
        </defs>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Head-to-head comparison chart ───────────────────────────────────────────
interface ComparisonChartProps {
  meResults: WeeklyResult[];
  themResults: WeeklyResult[];
  myName: string;
  theirName: string;
}

export function ComparisonChart({ meResults, themResults, myName, theirName }: ComparisonChartProps) {
  if (!meResults?.length || !themResults?.length) {
    return (
      <div className="flex items-center justify-center h-40 text-white/30 text-sm font-mono">
        Not enough data for comparison
      </div>
    );
  }

  // Merge by week
  const weeks = [...meResults].reverse().slice(-6);
  const data = weeks.map((r) => {
    const theirWeek = themResults.find(
      (tr) => new Date(tr.weekStart).toDateString() === new Date(r.weekStart).toDateString()
    );
    return {
      week: format(new Date(r.weekStart), "MMM d"),
      me: r.totalPosts,
      them: theirWeek?.totalPosts ?? 0,
      target: r.targetPosts,
    };
  });

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis
          dataKey="week"
          tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11, fontFamily: "var(--font-mono)" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11, fontFamily: "var(--font-mono)" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "rgba(168,85,247,0.05)" }}
          contentStyle={{
            background: "#0f0f1e",
            border: "1px solid rgba(168,85,247,0.2)",
            borderRadius: 12,
            fontFamily: "var(--font-mono)",
            fontSize: 12,
          }}
        />
        <Bar dataKey="me" name={myName} fill="url(#meGradient)" radius={[4, 4, 0, 0]} maxBarSize={24} />
        <Bar dataKey="them" name={theirName} fill="url(#themGradient)" radius={[4, 4, 0, 0]} maxBarSize={24} />
        <defs>
          <linearGradient id="meGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.7} />
          </linearGradient>
          <linearGradient id="themGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.7} />
          </linearGradient>
        </defs>
      </BarChart>
    </ResponsiveContainer>
  );
}
