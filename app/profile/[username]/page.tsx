"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import {
  Avatar,
  LoserBadge,
  WinnerBadge,
  StreakBadge,
  NeonButton,
  GlassCard,
  StatCard,
} from "@/components/ui";
import { WeeklyChart } from "@/components/dashboard/WeeklyChart";
import AppShell from "@/components/AppShell";
import {
  ArrowLeft,
  Trophy,
  TrendingDown,
  Flame,
  UserPlus,
  Calendar,
  BarChart2,
  Users,
  Swords,
  Edit2,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import toast from "react-hot-toast";

function ProfileContent() {
  const { username } = useParams();
  const { dbUser, token, refreshUser } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<any>(null);
  const [weeklyResults, setWeeklyResults] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [friendLoading, setFriendLoading] = useState(false);

  const isOwnProfile = dbUser?.username === username;

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token || !username) return;
      setLoading(true);
      try {
        const [profileRes, resultsRes] = await Promise.all([
          fetch(`/api/users/${username}`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`/api/weekly/results?limit=12`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        const [profileData, resultsData] = await Promise.all([
          profileRes.json(),
          resultsRes.json(),
        ]);

        if (!profileRes.ok) {
          router.push("/dashboard");
          return;
        }

        setProfile(profileData.user);

        // If own profile, use own results; otherwise the endpoint returns all for that user
        setWeeklyResults(profileData.recentResults || resultsData.results || []);
        if (resultsData.summary) setSummary(resultsData.summary);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [username, token]);

  const sendFriendRequest = async () => {
    if (!profile || !token) return;
    setFriendLoading(true);
    try {
      const res = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ toUsername: profile.username }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Friend request sent!");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setFriendLoading(false);
    }
  };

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

  if (!profile) return null;

  const isFriend = dbUser?.friends?.some((f: any) =>
    f === profile._id || f._id === profile._id || f._id?.toString() === profile._id
  );

  const winRate = profile.totalWins + profile.totalLosses > 0
    ? Math.round((profile.totalWins / (profile.totalWins + profile.totalLosses)) * 100)
    : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back */}
      {!isOwnProfile && (
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-white/40 hover:text-white/70 transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      )}

      {/* Profile header */}
      <GlassCard className="p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-purple-500/8 to-transparent rounded-bl-full pointer-events-none" />

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar
                src={profile.photoURL}
                username={profile.username}
                size={72}
                className="border-2 border-purple-500/30"
              />
              {profile.hasLoserBadge && (
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -bottom-2 -right-2 text-xl"
                >
                  😬
                </motion.div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h1 className="font-display font-extrabold text-2xl">{profile.displayName}</h1>
                {profile.hasLoserBadge && <LoserBadge />}
                {!profile.hasLoserBadge && profile.totalWins > 0 && <WinnerBadge />}
              </div>
              <p className="text-white/50 text-sm">@{profile.username}</p>
              {profile.bio && (
                <p className="text-white/60 text-sm mt-2 max-w-sm">{profile.bio}</p>
              )}
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {profile.streakCount > 0 && <StreakBadge count={profile.streakCount} />}
                <span className="text-xs text-white/30 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Joined {format(new Date(profile.createdAt), "MMM yyyy")}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 items-end">
            {isOwnProfile ? (
              <Link href="/settings">
                <NeonButton variant="secondary" size="sm">
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit Profile
                </NeonButton>
              </Link>
            ) : !isFriend ? (
              <NeonButton
                variant="secondary"
                size="sm"
                loading={friendLoading}
                onClick={sendFriendRequest}
              >
                <UserPlus className="w-3.5 h-3.5" />
                Add Friend
              </NeonButton>
            ) : (
              <span className="text-xs text-white/30 font-mono px-3 py-1.5 glass rounded-xl">
                Friends ✓
              </span>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          label="Total Wins"
          value={profile.totalWins}
          icon={<Trophy className="w-4 h-4" />}
          color="cyan"
        />
        <StatCard
          label="Total Losses"
          value={profile.totalLosses}
          icon={<TrendingDown className="w-4 h-4" />}
          color="red"
        />
        <StatCard
          label="Win Rate"
          value={`${winRate}%`}
          icon={<BarChart2 className="w-4 h-4" />}
          color="purple"
          subtitle={`${profile.totalWins + profile.totalLosses} total weeks`}
        />
        <StatCard
          label="Best Streak"
          value={`${profile.streakCount}w`}
          icon={<Flame className="w-4 h-4" />}
          color="orange"
        />
      </div>

      {/* Weekly chart */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 className="w-4 h-4 text-white/40" />
          <h3 className="font-display font-bold text-base">Weekly Performance History</h3>
        </div>
        <WeeklyChart results={weeklyResults} />
        {weeklyResults.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-3 pt-4 border-t border-white/5">
            {[
              { label: "Total Posts", value: weeklyResults.reduce((s, r) => s + r.totalPosts, 0) },
              {
                label: "Followers Gained",
                value: `+${weeklyResults.reduce((s, r) => s + (r.followersGained || 0), 0).toLocaleString()}`,
              },
              {
                label: "Best Week",
                value: `${Math.max(...weeklyResults.map((r) => r.totalPosts))} posts`,
              },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display font-bold text-lg text-purple-400">{stat.value}</div>
                <div className="text-xs text-white/30 font-mono">{stat.label}</div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Friends */}
      {profile.friends?.length > 0 && (
        <GlassCard className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-white/40" />
            <h3 className="font-display font-bold text-base">Friends ({profile.friends.length})</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {profile.friends.slice(0, 8).map((friend: any) => (
              <Link key={friend._id || friend} href={`/profile/${friend.username}`}>
                <div className="flex flex-col items-center gap-1 group">
                  <Avatar
                    src={friend.photoURL}
                    username={friend.username}
                    size={40}
                    showBadge={friend.hasLoserBadge}
                    className="group-hover:ring-2 ring-purple-500/40 transition-all"
                  />
                  <span className="text-xs text-white/40 group-hover:text-white/70 transition-colors">
                    @{friend.username}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}

export default function ProfilePage() {
  return <AppShell><ProfileContent /></AppShell>;
}
