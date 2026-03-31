"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { ProgressInputModal } from "@/components/challenge/ProgressInputModal";
import { ComparisonChart, WeeklyChart } from "@/components/dashboard/WeeklyChart";
import {
  Avatar,
  ProgressBar,
  LoserBadge,
  WinnerBadge,
  NeonButton,
  GlassCard,
  StatCard,
} from "@/components/ui";
import AppShell from "@/components/AppShell";
import {
  ArrowLeft,
  Plus,
  Trophy,
  Target,
  Calendar,
  Flame,
  BarChart2,
  TrendingUp,
} from "lucide-react";
import { format, addDays, startOfWeek, differenceInDays } from "date-fns";
import Link from "next/link";
import toast from "react-hot-toast";

function ChallengeDetailContent() {
  const { id } = useParams();
  const { dbUser, token } = useAuth();
  const router = useRouter();

  const [challenge, setChallenge] = useState<any>(null);
  const [myResults, setMyResults] = useState<any[]>([]);
  const [theirResults, setTheirResults] = useState<any[]>([]);
  const [progressLogs, setProgressLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showProgressModal, setShowProgressModal] = useState(false);

  const fetchChallenge = async () => {
    if (!token || !id) return;
    try {
      const [cRes, logsRes] = await Promise.all([
        fetch(`/api/challenges/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`/api/progress?challengeId=${id}`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const [cData, logsData] = await Promise.all([cRes.json(), logsRes.json()]);

      if (!cRes.ok) { router.push("/challenges"); return; }
      setChallenge(cData.challenge);
      setProgressLogs(logsData.logs || []);

      // Fetch weekly results for both participants
      const creator = cData.challenge.creator;
      const challenger = cData.challenge.challenger;
      const meId = dbUser?._id;
      const them = creator?._id === meId ? challenger : creator;

      const [myRes, theirRes] = await Promise.all([
        fetch(`/api/weekly/results?challengeId=${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        them ? fetch(`/api/weekly/results?challengeId=${id}&userId=${them._id}`, { headers: { Authorization: `Bearer ${token}` } }) : Promise.resolve(null),
      ]);
      const myData = await myRes.json();
      setMyResults(myData.results || []);
      if (theirRes) {
        const theirData = await theirRes.json();
        setTheirResults(theirData.results || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchChallenge(); }, [token, id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!challenge || !dbUser) return null;

  const { creator, challenger, targetPosts, participants, currentWeekStart, status } = challenge;
  const isCreator = creator?._id === dbUser._id;
  const me = isCreator ? creator : challenger;
  const them = isCreator ? challenger : creator;
  const myParticipant = participants?.find((p: any) => p.userId === dbUser._id || p.userId?.toString() === dbUser._id);
  const theirParticipant = participants?.find((p: any) => p.userId !== dbUser._id && p.userId?.toString() !== dbUser._id);

  const myPosts = myParticipant?.currentWeekPosts || 0;
  const theirPosts = theirParticipant?.currentWeekPosts || 0;
  const myWinning = myPosts >= targetPosts;
  const theirWinning = theirPosts >= targetPosts;

  const daysLeft = Math.max(0, differenceInDays(
    addDays(startOfWeek(new Date(currentWeekStart), { weekStartsOn: 1 }), 7),
    new Date()
  ));

  const platformEmoji: Record<string, string> = {
    TikTok: "🎵", Instagram: "📸", YouTube: "🎬", Twitter: "𝕏", LinkedIn: "💼",
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back + header */}
      <div>
        <Link href="/challenges" className="flex items-center gap-2 text-white/40 hover:text-white/70 transition-colors text-sm mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to challenges
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400">
                {platformEmoji[challenge.platform] || "📱"} {challenge.platform}
              </span>
              <span className={`text-xs font-mono px-2 py-0.5 rounded-full border ${
                status === "active"
                  ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400"
                  : "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"
              }`}>
                {status.toUpperCase()}
              </span>
              {daysLeft <= 2 && status === "active" && (
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400">
                  ⚡ {daysLeft === 0 ? "Resets today" : `${daysLeft}d left`}
                </span>
              )}
            </div>
            <h1 className="font-display font-extrabold text-2xl md:text-3xl">{challenge.title}</h1>
            {challenge.description && (
              <p className="text-white/40 text-sm mt-1">{challenge.description}</p>
            )}
          </div>

          {status === "active" && (
            <NeonButton onClick={() => setShowProgressModal(true)}>
              <Plus className="w-4 h-4" />
              Log Today
            </NeonButton>
          )}
        </div>
      </div>

      {/* Head-to-head battle card */}
      <GlassCard className="p-6 border-purple-500/10" glow="purple">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-mono text-white/40 uppercase tracking-wider">This Week's Battle</p>
          <div className="flex items-center gap-1.5 text-xs text-white/30 font-mono">
            <Calendar className="w-3 h-3" />
            {format(new Date(currentWeekStart), "MMM d")} – {format(
              addDays(startOfWeek(new Date(currentWeekStart), { weekStartsOn: 1 }), 6),
              "MMM d"
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 items-center mt-4">
          {/* Me */}
          <div className="text-center space-y-3">
            <div className="flex flex-col items-center gap-2">
              <div className="relative">
                <Avatar src={me?.photoURL} username={me?.username} size={56} className="border-2 border-purple-500/30" />
                {myWinning && <div className="absolute -top-1 -right-1 text-lg">👑</div>}
              </div>
              <div>
                <p className="font-medium text-sm text-white/90">You</p>
                <p className="text-xs text-white/40">@{me?.username}</p>
              </div>
            </div>
            <div className={`font-display font-extrabold text-4xl ${myWinning ? "text-cyan-400" : "text-white/80"}`}>
              {myPosts}
            </div>
            <ProgressBar value={myPosts} max={targetPosts} color={myWinning ? "cyan" : "purple"} height={6} />
            {myWinning ? <WinnerBadge size="sm" /> : myParticipant?.hasLoserBadge ? <LoserBadge size="sm" /> : null}
          </div>

          {/* VS */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-2xl font-display font-black text-white/20">VS</div>
            <div className="text-center">
              <div className="text-xs font-mono text-white/30">target</div>
              <div className="font-display font-bold text-xl text-purple-400 flex items-center gap-1">
                <Target className="w-4 h-4" />
                {targetPosts}
              </div>
            </div>
            <div className="text-xs font-mono text-white/30 text-center">
              {daysLeft === 0 ? "Resets today" : `${daysLeft}d remaining`}
            </div>
          </div>

          {/* Them */}
          <div className="text-center space-y-3">
            <div className="flex flex-col items-center gap-2">
              <div className="relative">
                <Avatar src={them?.photoURL} username={them?.username} size={56} className="border-2 border-blue-500/30" />
                {theirWinning && <div className="absolute -top-1 -right-1 text-lg">👑</div>}
              </div>
              <div>
                <p className="font-medium text-sm text-white/90">{them?.displayName}</p>
                <p className="text-xs text-white/40">@{them?.username}</p>
              </div>
            </div>
            <div className={`font-display font-extrabold text-4xl ${theirWinning ? "text-cyan-400" : "text-white/80"}`}>
              {theirPosts}
            </div>
            <ProgressBar value={theirPosts} max={targetPosts} color={theirWinning ? "cyan" : "blue"} height={6} />
            {theirWinning ? <WinnerBadge size="sm" /> : theirParticipant?.hasLoserBadge ? <LoserBadge size="sm" /> : null}
          </div>
        </div>
      </GlassCard>

      {/* Stats + chart row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* My weekly history */}
        <GlassCard className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 className="w-4 h-4 text-white/40" />
            <h3 className="font-display font-bold text-sm">Your History</h3>
          </div>
          <WeeklyChart results={myResults} challengeTarget={targetPosts} />
        </GlassCard>

        {/* Head to head comparison */}
        <GlassCard className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-white/40" />
            <h3 className="font-display font-bold text-sm">Head-to-Head</h3>
          </div>
          <ComparisonChart
            meResults={myResults}
            themResults={theirResults}
            myName="You"
            theirName={them?.displayName || "Opponent"}
          />
        </GlassCard>
      </div>

      {/* Recent logs */}
      {progressLogs.length > 0 && (
        <GlassCard className="p-5">
          <h3 className="font-display font-bold text-sm mb-4">Recent Activity</h3>
          <div className="space-y-2">
            {progressLogs.slice(0, 5).map((log) => (
              <div key={log._id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <span className="text-sm">{platformEmoji[challenge.platform] || "📱"}</span>
                  </div>
                  <div>
                    <p className="text-sm text-white/80">
                      <span className="text-purple-400 font-bold">{log.postsCount}</span> posts
                    </p>
                    {log.notes && <p className="text-xs text-white/40">{log.notes}</p>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono text-white/40">
                    {format(new Date(log.date), "MMM d")}
                  </p>
                  <p className="text-xs text-white/30">
                    {log.followerCount?.toLocaleString()} followers
                  </p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Progress modal */}
      {showProgressModal && (
        <ProgressInputModal
          challenge={challenge}
          currentPosts={myPosts}
          currentFollowers={myParticipant?.currentFollowers || 0}
          token={token!}
          onSuccess={(weekTotal, followers) => {
            fetchChallenge();
            toast.success(`Logged! Week total: ${weekTotal}/${targetPosts} 🔥`);
          }}
          onClose={() => setShowProgressModal(false)}
        />
      )}
    </div>
  );
}

export default function ChallengeDetailPage() {
  return <AppShell><ChallengeDetailContent /></AppShell>;
}
