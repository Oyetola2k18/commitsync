"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { GlassCard, StatCard, NeonButton } from "@/components/ui";
import AppShell from "@/components/AppShell";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Cell, Legend,
} from "recharts";
import { BarChart2, TrendingUp, Trophy, Flame, Star, Users, Calendar } from "lucide-react";

const platformEmoji: Record<string, string> = {
  TikTok: "🎵", Instagram: "📸", YouTube: "🎬", Twitter: "𝕏", LinkedIn: "💼",
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-bright rounded-xl p-3 border border-purple-500/20 text-xs min-w-[120px]">
      <p className="font-mono text-white/60 mb-2">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

function AnalyticsContent() {
  const { token } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [months, setMonths] = useState(3);

  useEffect(() => {
    const fetch_ = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const res = await fetch(`/api/analytics?months=${months}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        setData(json);
      } finally {
        setLoading(false);
      }
    };
    fetch_();
  }, [token, months]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl">Analytics</h1>
          <p className="text-white/40 text-sm mt-1">Your content consistency over time</p>
        </div>
        <div className="flex gap-2">
          {[1, 3, 6].map((m) => (
            <button
              key={m}
              onClick={() => setMonths(m)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all ${
                months === m
                  ? "bg-purple-500/20 border border-purple-500/30 text-purple-300"
                  : "glass border border-white/5 text-white/40 hover:text-white/70"
              }`}
            >
              {m}M
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass rounded-2xl h-28 border border-white/5 shimmer" />
          ))}
        </div>
      ) : data ? (
        <>
          {/* Overall stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Posts"
              value={data.overall.totalPosts}
              icon={<BarChart2 className="w-4 h-4" />}
              color="purple"
              subtitle={`last ${months} month${months > 1 ? "s" : ""}`}
            />
            <StatCard
              label="Followers Gained"
              value={`+${data.overall.totalFollowersGained.toLocaleString()}`}
              icon={<Users className="w-4 h-4" />}
              color="blue"
            />
            <StatCard
              label="Weekly Wins"
              value={data.overall.totalWins}
              icon={<Trophy className="w-4 h-4" />}
              color="cyan"
            />
            <StatCard
              label="Win Rate"
              value={
                data.overall.totalWins + data.overall.totalLosses > 0
                  ? `${Math.round((data.overall.totalWins / (data.overall.totalWins + data.overall.totalLosses)) * 100)}%`
                  : "—"
              }
              icon={<Star className="w-4 h-4" />}
              color="orange"
            />
          </div>

          {/* Best month callout */}
          {data.overall.bestMonth && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-4 border border-cyan-500/20 flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                <Flame className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <p className="text-xs font-mono text-white/40 uppercase tracking-wider">Best Month</p>
                <p className="font-display font-bold">
                  <span className="text-cyan-400">{data.overall.bestMonth.month}</span>
                  {" — "}
                  <span>{data.overall.bestMonth.totalPosts} posts</span>
                  {" · "}
                  <span className="text-white/60">{data.overall.bestMonth.wins}W / {data.overall.bestMonth.losses}L</span>
                </p>
              </div>
            </motion.div>
          )}

          {/* Monthly posts chart */}
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart2 className="w-4 h-4 text-white/40" />
              <h3 className="font-display font-bold text-base">Monthly Posts</h3>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.monthlyData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="monthShort" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(168,85,247,0.05)" }} />
                <Bar dataKey="totalPosts" name="Posts" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  {data.monthlyData.map((entry: any, i: number) => (
                    <Cell key={i} fill={entry.winRate >= 50 ? "url(#analyticsWin)" : "url(#analyticsLose)"} />
                  ))}
                </Bar>
                <defs>
                  <linearGradient id="analyticsWin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.7} />
                  </linearGradient>
                  <linearGradient id="analyticsLose" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.5} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>

          {/* Win/loss + follower growth side by side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Win/Loss trend */}
            <GlassCard className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-4 h-4 text-white/40" />
                <h3 className="font-display font-bold text-sm">Win / Loss by Month</h3>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={data.monthlyData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="monthShort" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(168,85,247,0.05)" }} />
                  <Bar dataKey="wins" name="Wins" fill="#22d3ee" radius={[4, 4, 0, 0]} maxBarSize={20} />
                  <Bar dataKey="losses" name="Losses" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={20} opacity={0.7} />
                </BarChart>
              </ResponsiveContainer>
            </GlassCard>

            {/* Follower growth */}
            <GlassCard className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-white/40" />
                <h3 className="font-display font-bold text-sm">Followers Gained</h3>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={data.monthlyData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="monthShort" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="followersGained"
                    name="Followers"
                    stroke="#a855f7"
                    strokeWidth={2}
                    dot={{ fill: "#a855f7", r: 4, strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: "#a855f7", strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </GlassCard>
          </div>

          {/* Per-challenge breakdown */}
          {data.challengeStats.length > 0 && (
            <GlassCard className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-4 h-4 text-white/40" />
                <h3 className="font-display font-bold text-base">By Challenge</h3>
              </div>
              <div className="space-y-3">
                {data.challengeStats.map((cs: any, i: number) => (
                  <motion.div
                    key={cs.challenge._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-4 p-3 glass rounded-xl border border-white/5"
                  >
                    <div className="text-xl w-8 text-center">
                      {platformEmoji[cs.challenge.platform] || "📱"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{cs.challenge.title}</p>
                      <p className="text-xs text-white/40 font-mono">
                        {cs.wins}W / {cs.losses}L · {cs.totalPosts} posts
                      </p>
                    </div>
                    <div className="text-right">
                      <div className={`font-display font-bold text-lg ${cs.winRate >= 50 ? "text-cyan-400" : "text-red-400"}`}>
                        {cs.winRate}%
                      </div>
                      <div className="text-xs text-white/30 font-mono">win rate</div>
                    </div>
                    {/* Mini win rate bar */}
                    <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${cs.winRate}%` }}
                        transition={{ delay: 0.3 + i * 0.05, duration: 0.8 }}
                        className={`h-full rounded-full ${cs.winRate >= 50 ? "bg-cyan-400" : "bg-red-400"}`}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Monthly summary table */}
          <GlassCard className="p-5 overflow-x-auto">
            <h3 className="font-display font-bold text-base mb-4">Monthly Summary</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/30 font-mono text-xs uppercase tracking-wider">
                  <th className="text-left pb-3">Month</th>
                  <th className="text-center pb-3">Posts</th>
                  <th className="text-center pb-3">W / L</th>
                  <th className="text-center pb-3">Win %</th>
                  <th className="text-right pb-3">Followers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[...data.monthlyData].reverse().map((m: any) => (
                  <tr key={m.month} className="group">
                    <td className="py-3 font-medium text-white/80">{m.month}</td>
                    <td className="py-3 text-center font-mono text-purple-400">{m.totalPosts}</td>
                    <td className="py-3 text-center font-mono">
                      <span className="text-cyan-400">{m.wins}</span>
                      <span className="text-white/20"> / </span>
                      <span className="text-red-400">{m.losses}</span>
                    </td>
                    <td className="py-3 text-center">
                      <span className={`font-mono font-bold ${m.winRate >= 50 ? "text-cyan-400" : "text-red-400"}`}>
                        {m.weekCount > 0 ? `${m.winRate}%` : "—"}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono text-white/60">
                      {m.followersGained > 0 ? `+${m.followersGained.toLocaleString()}` : m.followersGained}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>
        </>
      ) : (
        <div className="text-center py-20 text-white/30">
          <BarChart2 className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>No analytics data yet</p>
          <p className="text-sm mt-1">Complete a week of a challenge to see your stats</p>
        </div>
      )}
    </div>
  );
}

export default function AnalyticsPage() {
  return <AppShell><AnalyticsContent /></AppShell>;
}
