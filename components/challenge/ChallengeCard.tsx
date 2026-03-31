"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { differenceInDays, startOfWeek, addDays, format } from "date-fns";
import { Swords, Clock, Trophy, TrendingDown, ChevronRight } from "lucide-react";
import { Avatar, ProgressBar, LoserBadge } from "@/components/ui";
import { ResetCountdownBadge } from "@/components/dashboard/WeeklyCountdown";
import { cn } from "@/utils/cn";

interface Participant {
  userId: string;
  currentWeekPosts: number;
  hasLoserBadge: boolean;
}

interface ChallengeCardProps {
  challenge: {
    _id: string;
    title: string;
    platform: string;
    targetPosts: number;
    status: string;
    currentWeekStart: string;
    creator: any;
    challenger: any;
    participants: Participant[];
  };
  currentUserId: string;
  index?: number;
}

const platformColors: Record<string, string> = {
  TikTok: "text-pink-400 bg-pink-500/10 border-pink-500/20",
  Instagram: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  YouTube: "text-red-400 bg-red-500/10 border-red-500/20",
  Twitter: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  LinkedIn: "text-blue-600 bg-blue-600/10 border-blue-600/20",
  default: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
};

const platformEmoji: Record<string, string> = {
  TikTok: "🎵",
  Instagram: "📸",
  YouTube: "🎬",
  Twitter: "𝕏",
  LinkedIn: "💼",
};

function getDaysUntilReset(weekStart: string) {
  const start = new Date(weekStart);
  const nextMonday = addDays(startOfWeek(start, { weekStartsOn: 1 }), 7);
  const days = differenceInDays(nextMonday, new Date());
  return Math.max(0, days);
}

export function ChallengeCard({ challenge, currentUserId, index = 0 }: ChallengeCardProps) {
  const { _id, title, platform, targetPosts, status, currentWeekStart, creator, challenger, participants } = challenge;

  const daysLeft = getDaysUntilReset(currentWeekStart);
  const colorClass = platformColors[platform] || platformColors.default;
  const emoji = platformEmoji[platform] || "📱";

  const getParticipant = (userId: string) =>
    participants?.find((p) => p.userId === userId || p.userId?.toString() === userId);

  const creatorParticipant = getParticipant(creator?._id);
  const challengerParticipant = getParticipant(challenger?._id);

  const users = [
    { user: creator, participant: creatorParticipant, isMe: creator?._id === currentUserId },
    { user: challenger, participant: challengerParticipant, isMe: challenger?._id === currentUserId },
  ];

  const isUrgent = daysLeft <= 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
    >
      <Link href={`/challenges/${_id}`}>
        <div className={cn(
          "glass rounded-2xl p-5 border border-white/5 transition-all duration-300 cursor-pointer group",
          "hover:border-purple-500/30 hover:shadow-[0_0_30px_rgba(168,85,247,0.08)] hover:-translate-y-0.5"
        )}>
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={cn("text-xs font-mono px-2 py-0.5 rounded-full border", colorClass)}>
                  {emoji} {platform}
                </span>
                {status === "active" && (
                  <ResetCountdownBadge />
                )}
                {status === "pending" && (
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-400">
                    PENDING
                  </span>
                )}
              </div>
              <h3 className="font-display font-bold text-base text-white/90 truncate">{title}</h3>
              <p className="text-white/40 text-xs mt-0.5 font-mono">{targetPosts} posts / week</p>
            </div>
            <div className="flex items-center gap-1 text-white/20 group-hover:text-white/50 transition-colors ml-3">
              <Swords className="w-4 h-4" />
              <ChevronRight className="w-3 h-3" />
            </div>
          </div>

          {/* Participants */}
          {status === "active" && (
            <div className="space-y-3">
              {users.map(({ user, participant, isMe }) => {
                if (!user || !participant) return null;
                const posts = participant.currentWeekPosts || 0;
                const pct = targetPosts > 0 ? (posts / targetPosts) * 100 : 0;
                const won = posts >= targetPosts;

                return (
                  <div key={user._id} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar
                          src={user.photoURL}
                          username={user.username}
                          size={24}
                          showBadge={participant.hasLoserBadge}
                        />
                        <span className={cn("text-xs font-medium", isMe ? "text-white/90" : "text-white/60")}>
                          {isMe ? "You" : `@${user.username}`}
                        </span>
                        {won && <Trophy className="w-3 h-3 text-cyan-400" />}
                        {!won && participant.hasLoserBadge && <TrendingDown className="w-3 h-3 text-red-400" />}
                      </div>
                      <span className="text-xs font-mono text-white/50">
                        <span className={won ? "text-cyan-400 font-bold" : "text-white/80"}>{posts}</span>
                        <span className="text-white/30">/{targetPosts}</span>
                      </span>
                    </div>
                    <ProgressBar
                      value={posts}
                      max={targetPosts}
                      color={won ? "cyan" : isMe ? "purple" : "blue"}
                      height={4}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {status === "pending" && (
            <div className="flex items-center gap-2 text-white/40 text-xs">
              <Clock className="w-3.5 h-3.5" />
              <span>Waiting for {creator?._id === currentUserId ? challenger?.displayName : creator?.displayName} to accept</span>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
