"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { ChallengeCard } from "@/components/challenge/ChallengeCard";
import { WeeklyChart } from "@/components/dashboard/WeeklyChart";
import {
  StatCard,
  LoserBadge,
  StreakBadge,
  NeonButton,
  EmptyState,
  Avatar,
  GlassCard,
} from "@/components/ui";
import { CreateChallengeModal } from "@/components/challenge/CreateChallengeModal";
import { WeeklyCountdown } from "@/components/dashboard/WeeklyCountdown";
import {
  Swords,
  Trophy,
  TrendingDown,
  Flame,
  Plus,
  Users,
  BarChart2,
  Star,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

import AppShell from "@/components/AppShell";

function DashboardContent() {
  const { dbUser, token } = useAuth();
  const [challenges, setChallenges] = useState<any[]>([]);
  const [weeklyResults, setWeeklyResults] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [friends, setFriends] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [challengesRes, resultsRes, friendsRes, requestsRes] = await Promise.all([
        fetch("/api/challenges?status=active", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/weekly/results?limit=8", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/users/me", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/friends", { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      const [challengesData, resultsData, friendsReqData] = await Promise.all([
        challengesRes.json(),
        resultsRes.json(),
        requestsRes.json(),
      ]);

      setChallenges(challengesData.challenges || []);
      setWeeklyResults(resultsData.results || []);
      setSummary(resultsData.summary);
      setPendingRequests(friendsReqData.incoming || []);

      // Get friends from user doc
      const userRes = await fetch("/api/users/me", { headers: { Authorization: `Bearer ${token}` } });
      const userData = await userRes.json();
      if (userData.user?.friends) setFriends(userData.user.friends);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  if (!dbUser) return null;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <p className="text-white/40 text-sm font-mono mb-1">{format(new Date(), "EEEE, MMMM d")}</p>
          <h1 className="font-display font-extrabold text-3xl md:text-4xl">
            {greeting()},{" "}
            <span className="gradient-text">{dbUser.displayName.split(" ")[0]}</span>
          </h1>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {dbUser.hasLoserBadge && <LoserBadge />}
            {!dbUser.hasLoserBadge && dbUser.totalWins > 0 && <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono"><Trophy className="w-3 h-3" />On a roll</div>}
            {dbUser.streakCount > 0 && <StreakBadge count={dbUser.streakCount} />}
          </div>
        </div>
        <NeonButton
          onClick={() => setShowCreateModal(true)}
          size="md"
          className="hidden sm:flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Challenge
        </NeonButton>
      </motion.div>

      {/* Loser badge warning */}
      <AnimatePresence>
        {dbUser.hasLoserBadge && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass rounded-2xl p-4 border border-red-500/30"
            style={{ boxShadow: "0 0 30px rgba(239,68,68,0.1)" }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <p className="font-display font-bold text-red-400">You're carrying the Loser Badge</p>
                <p className="text-white/50 text-sm">Hit your weekly target to remove it. You've got this.</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pending friend requests */}
      <AnimatePresence>
        {pendingRequests.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <GlassCard className="p-4 border-blue-500/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {pendingRequests.slice(0, 3).map((req) => (
                      <Avatar key={req._id} src={req.from?.photoURL} username={req.from?.username} size={28} className="border-2 border-dark-800" />
                    ))}
                  </div>
                  <p className="text-sm text-white/70">
                    <span className="text-white font-medium">{pendingRequests.length}</span> pending friend request{pendingRequests.length > 1 ? "s" : ""}
                  </p>
                </div>
                <Link href="/friends">
                  <NeonButton variant="secondary" size="sm">View →</NeonButton>
                </Link>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats grid */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <StatCard
          label="Active Challenges"
          value={challenges.length}
          icon={<Swords className="w-4 h-4" />}
          color="purple"
        />
        <StatCard
          label="Total Wins"
          value={summary?.wins ?? dbUser.totalWins}
          icon={<Trophy className="w-4 h-4" />}
          color="cyan"
        />
        <StatCard
          label="Win Streak"
          value={`${dbUser.streakCount}w`}
          icon={<Flame className="w-4 h-4" />}
          color="orange"
          subtitle={dbUser.streakCount > 0 ? "Keep it going!" : "Start a streak"}
        />
        <StatCard
          label="Followers Gained"
          value={`+${(summary?.totalFollowersGained ?? 0).toLocaleString()}`}
          icon={<Users className="w-4 h-4" />}
          color="blue"
          subtitle="all time"
        />
      </motion.div>

      {/* Weekly countdown */}
      <WeeklyCountdown />

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Challenges */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl">Active Challenges</h2>
            <Link href="/challenges" className="text-xs text-purple-400 hover:text-purple-300 font-mono transition-colors">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="glass rounded-2xl h-32 border border-white/5 shimmer" />
              ))}
            </div>
          ) : challenges.length === 0 ? (
            <EmptyState
              icon={<Swords className="w-8 h-8" />}
              title="No active challenges"
              description="Start a challenge with a friend to track your consistency together."
              action={
                <NeonButton onClick={() => setShowCreateModal(true)} size="sm">
                  <Plus className="w-3.5 h-3.5" />
                  Create Challenge
                </NeonButton>
              }
            />
          ) : (
            <div className="space-y-4">
              {challenges.slice(0, 4).map((c, i) => (
                <ChallengeCard
                  key={c._id}
                  challenge={c}
                  currentUserId={dbUser._id}
                  index={i}
                />
              ))}
            </div>
          )}

          {/* Mobile create button */}
          <NeonButton onClick={() => setShowCreateModal(true)} className="w-full sm:hidden">
            <Plus className="w-4 h-4" />
            New Challenge
          </NeonButton>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Performance chart */}
          <GlassCard className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-base">Weekly Performance</h3>
              <BarChart2 className="w-4 h-4 text-white/30" />
            </div>
            <WeeklyChart results={weeklyResults} />

            {summary && (
              <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-2 gap-3">
                <div className="text-center">
                  <div className="font-display font-bold text-xl text-cyan-400">{summary.wins}</div>
                  <div className="text-xs text-white/40 font-mono">Wins</div>
                </div>
                <div className="text-center">
                  <div className="font-display font-bold text-xl text-red-400">{summary.losses}</div>
                  <div className="text-xs text-white/40 font-mono">Losses</div>
                </div>
              </div>
            )}
          </GlassCard>

          {/* Leaderboard teaser */}
          {friends.length > 0 && (
            <GlassCard className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-base">Friend Leaderboard</h3>
                <Star className="w-4 h-4 text-white/30" />
              </div>
              <div className="space-y-3">
                {[{ user: dbUser, isMe: true }, ...friends.slice(0, 3).map((f: any) => ({ user: f, isMe: false }))].map(({ user, isMe }, idx) => (
                  <div key={user._id || user.username} className="flex items-center gap-3">
                    <span className={`w-5 text-center text-xs font-mono ${idx === 0 ? "text-yellow-400" : "text-white/30"}`}>
                      #{idx + 1}
                    </span>
                    <Avatar src={user.photoURL} username={user.username} size={28} showBadge={user.hasLoserBadge} />
                    <span className={`text-sm flex-1 truncate ${isMe ? "text-white/90 font-medium" : "text-white/60"}`}>
                      {isMe ? "You" : user.displayName}
                    </span>
                    {user.hasLoserBadge
                      ? <TrendingDown className="w-3.5 h-3.5 text-red-400" />
                      : <Trophy className="w-3.5 h-3.5 text-cyan-400/50" />}
                  </div>
                ))}
              </div>
              <Link href="/friends">
                <NeonButton variant="ghost" size="sm" className="w-full mt-3 text-xs">
                  View all friends →
                </NeonButton>
              </Link>
            </GlassCard>
          )}
        </div>
      </div>

      {/* Create challenge modal */}
      {showCreateModal && (
        <CreateChallengeModal
          token={token!}
          friends={friends}
          onSuccess={fetchData}
          onClose={() => setShowCreateModal(false)}
        />
      )}
    </div>
  );
}


export default function DashboardPage() {
  return <AppShell><DashboardContent /></AppShell>;
}
