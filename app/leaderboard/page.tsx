"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, LoserBadge, StreakBadge, GlassCard, StatCard } from "@/components/ui";
import AppShell from "@/components/AppShell";
import { Trophy, Flame, TrendingDown, Medal, Crown, Star } from "lucide-react";
import Link from "next/link";

const rankColors = [
  "from-yellow-400 to-amber-500",   // #1
  "from-slate-300 to-slate-400",    // #2
  "from-amber-600 to-amber-700",    // #3
];

const rankIcons = [
  <Crown className="w-4 h-4" key="1" />,
  <Medal className="w-4 h-4" key="2" />,
  <Medal className="w-4 h-4" key="3" />,
];

function LeaderboardContent() {
  const { dbUser, token } = useAuth();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch("/api/leaderboard", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setLeaderboard(d.leaderboard || []))
      .finally(() => setLoading(false));
  }, [token]);

  if (!dbUser) return null;

  const myEntry = leaderboard.find((e) => e.isMe);
  const topThree = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl">Leaderboard</h1>
        <p className="text-white/40 text-sm mt-1">You vs. your friends — ranked by wins</p>
      </div>

      {/* My rank callout */}
      {myEntry && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-4 border border-purple-500/20 flex items-center gap-4"
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-display font-extrabold text-lg
            ${myEntry.rank <= 3
              ? `bg-gradient-to-br ${rankColors[myEntry.rank - 1]} text-white`
              : "bg-white/5 text-white/60"}`}
          >
            #{myEntry.rank}
          </div>
          <div className="flex-1">
            <p className="text-sm text-white/50">Your rank among friends</p>
            <p className="font-display font-bold">
              {myEntry.rank === 1 ? "You're at the top 👑" :
               myEntry.rank === 2 ? "So close to #1" :
               myEntry.rank === 3 ? "On the podium!" :
               `${myEntry.rank - 1} wins behind #${myEntry.rank - 1}`}
            </p>
          </div>
          <div className="text-right">
            <div className="font-display font-bold text-2xl text-cyan-400">{myEntry.totalWins}W</div>
            <div className="text-xs text-white/30 font-mono">{myEntry.totalLosses}L</div>
          </div>
        </motion.div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass rounded-2xl h-20 border border-white/5 shimmer" />
          ))}
        </div>
      ) : leaderboard.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <Trophy className="w-12 h-12 mx-auto text-white/10 mb-4" />
          <p className="text-white/40">Add friends to see the leaderboard</p>
        </GlassCard>
      ) : (
        <>
          {/* Podium — top 3 */}
          {topThree.length >= 2 && (
            <div className="flex items-end justify-center gap-3 pt-4 pb-2">
              {/* 2nd */}
              {topThree[1] && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="flex flex-col items-center gap-2 flex-1"
                >
                  <div className="relative">
                    <Avatar src={topThree[1].photoURL} username={topThree[1].username} size={52} showBadge={topThree[1].hasLoserBadge} />
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gradient-to-br from-slate-300 to-slate-400 flex items-center justify-center text-[10px] font-bold text-white">
                      2
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-medium text-white/80 truncate max-w-[80px]">
                      {topThree[1].isMe ? "You" : topThree[1].displayName}
                    </p>
                    <p className="text-xs font-mono text-cyan-400 font-bold">{topThree[1].totalWins}W</p>
                  </div>
                  <div className="w-full h-16 bg-gradient-to-t from-slate-500/20 to-transparent rounded-t-xl border border-slate-500/20 flex items-end justify-center pb-1">
                    <span className="text-slate-400 text-xs font-mono">#2</span>
                  </div>
                </motion.div>
              )}

              {/* 1st */}
              {topThree[0] && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className="flex flex-col items-center gap-2 flex-1"
                >
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Crown className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
                    <div className="relative">
                      <Avatar src={topThree[0].photoURL} username={topThree[0].username} size={64}
                        className="ring-2 ring-yellow-400/50 shadow-[0_0_20px_rgba(250,204,21,0.3)]"
                        showBadge={topThree[0].hasLoserBadge} />
                    </div>
                  </motion.div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-white truncate max-w-[90px]">
                      {topThree[0].isMe ? "You" : topThree[0].displayName}
                    </p>
                    <p className="text-sm font-mono text-yellow-400 font-bold">{topThree[0].totalWins}W</p>
                  </div>
                  <div className="w-full h-24 bg-gradient-to-t from-yellow-500/15 to-transparent rounded-t-xl border border-yellow-500/20 flex items-end justify-center pb-1">
                    <span className="text-yellow-400 text-xs font-mono">#1</span>
                  </div>
                </motion.div>
              )}

              {/* 3rd */}
              {topThree[2] && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="flex flex-col items-center gap-2 flex-1"
                >
                  <div className="relative">
                    <Avatar src={topThree[2].photoURL} username={topThree[2].username} size={52} showBadge={topThree[2].hasLoserBadge} />
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gradient-to-br from-amber-600 to-amber-700 flex items-center justify-center text-[10px] font-bold text-white">
                      3
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-medium text-white/80 truncate max-w-[80px]">
                      {topThree[2].isMe ? "You" : topThree[2].displayName}
                    </p>
                    <p className="text-xs font-mono text-cyan-400 font-bold">{topThree[2].totalWins}W</p>
                  </div>
                  <div className="w-full h-10 bg-gradient-to-t from-amber-700/20 to-transparent rounded-t-xl border border-amber-700/20 flex items-end justify-center pb-1">
                    <span className="text-amber-600 text-xs font-mono">#3</span>
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {/* Full rankings list */}
          <div className="space-y-2">
            {leaderboard.map((entry, i) => {
              const winRate = entry.totalWins + entry.totalLosses > 0
                ? Math.round((entry.totalWins / (entry.totalWins + entry.totalLosses)) * 100)
                : 0;
              const isTop3 = entry.rank <= 3;

              return (
                <motion.div
                  key={entry._id || entry.username}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`glass rounded-2xl p-4 border transition-all ${
                    entry.isMe
                      ? "border-purple-500/30 bg-purple-500/5"
                      : "border-white/5 hover:border-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank */}
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-extrabold text-sm flex-shrink-0
                      ${isTop3
                        ? `bg-gradient-to-br ${rankColors[entry.rank - 1]} text-white shadow-lg`
                        : "bg-white/5 text-white/30"}`}
                    >
                      {isTop3 ? rankIcons[entry.rank - 1] : `#${entry.rank}`}
                    </div>

                    {/* Avatar */}
                    <Link href={`/profile/${entry.username}`}>
                      <Avatar src={entry.photoURL} username={entry.username} size={40} showBadge={entry.hasLoserBadge} />
                    </Link>

                    {/* Name + badges */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link href={`/profile/${entry.username}`}>
                          <p className={`font-medium text-sm hover:text-purple-300 transition-colors ${entry.isMe ? "text-white" : "text-white/80"}`}>
                            {entry.isMe ? `You (${entry.displayName})` : entry.displayName}
                          </p>
                        </Link>
                        {entry.hasLoserBadge && <LoserBadge size="sm" />}
                        {entry.streakCount >= 3 && <StreakBadge count={entry.streakCount} />}
                      </div>
                      <p className="text-xs text-white/40">@{entry.username}</p>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-right flex-shrink-0">
                      <div className="hidden sm:block">
                        <div className="text-xs text-white/30 font-mono">win rate</div>
                        <div className={`font-mono font-bold text-sm ${winRate >= 50 ? "text-cyan-400" : "text-red-400"}`}>
                          {entry.totalWins + entry.totalLosses > 0 ? `${winRate}%` : "—"}
                        </div>
                      </div>
                      <div className="hidden sm:block">
                        <div className="text-xs text-white/30 font-mono">streak</div>
                        <div className="font-mono font-bold text-sm text-orange-400 flex items-center gap-1">
                          {entry.streakCount > 0 && <Flame className="w-3 h-3" />}
                          {entry.streakCount}w
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-white/30 font-mono">record</div>
                        <div className="font-mono text-sm">
                          <span className="text-cyan-400 font-bold">{entry.totalWins}</span>
                          <span className="text-white/20">W </span>
                          <span className="text-red-400">{entry.totalLosses}</span>
                          <span className="text-white/20">L</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default function LeaderboardPage() {
  return <AppShell><LeaderboardContent /></AppShell>;
}
