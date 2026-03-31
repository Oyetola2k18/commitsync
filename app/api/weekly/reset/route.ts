import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import ChallengeModel from "@/models/Challenge";
import UserModel from "@/models/User";
import WeeklyResultModel from "@/models/WeeklyResult";
import ProgressLogModel from "@/models/ProgressLog";
import { startOfWeek, endOfWeek, subWeeks } from "date-fns";

// This route should be called by a cron job every Monday
// Protected by a secret header
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const now = new Date();
  const lastWeekStart = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
  const lastWeekEnd = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
  const newWeekStart = startOfWeek(now, { weekStartsOn: 1 });

  const activeChallenges = await ChallengeModel.find({ status: "active" });
  let processed = 0;

  for (const challenge of activeChallenges) {
    for (const participant of challenge.participants) {
      // Get all logs for this participant this past week
      const logs = await ProgressLogModel.find({
        userId: participant.userId,
        challengeId: challenge._id,
        date: { $gte: lastWeekStart, $lte: lastWeekEnd },
      });

      const totalPosts = logs.reduce((sum, l) => sum + l.postsCount, 0);
      const won = totalPosts >= challenge.targetPosts;

      // Get follower counts from first and last logs
      const sortedLogs = logs.sort((a, b) => a.date.getTime() - b.date.getTime());
      const followersStart = sortedLogs[0]?.followerCount ?? participant.currentFollowers;
      const followersEnd = sortedLogs[sortedLogs.length - 1]?.followerCount ?? participant.currentFollowers;

      // Save weekly result
      await WeeklyResultModel.create({
        challengeId: challenge._id,
        userId: participant.userId,
        weekStart: lastWeekStart,
        weekEnd: lastWeekEnd,
        totalPosts,
        targetPosts: challenge.targetPosts,
        followersStart,
        followersEnd,
        followersGained: followersEnd - followersStart,
        won,
      });

      // Update user stats and badge
      const update: any = won
        ? { $inc: { totalWins: 1 }, $set: { hasLoserBadge: false } }
        : { $inc: { totalLosses: 1 }, $set: { hasLoserBadge: true } };

      // Update streak
      const user = await UserModel.findById(participant.userId);
      if (user) {
        if (won) {
          user.streakCount += 1;
          user.totalWins += 1;
          user.hasLoserBadge = false;
        } else {
          user.streakCount = 0;
          user.totalLosses += 1;
          user.hasLoserBadge = true;
        }
        await user.save();

        // Fire notifications (non-blocking)
        const { notifyWeeklyResult, notifyStreakMilestone } = await import("@/lib/notifications");
        notifyWeeklyResult(user._id.toString(), won, totalPosts, challenge.targetPosts);
        if (won && user.streakCount > 0) {
          notifyStreakMilestone(user._id.toString(), user.streakCount);
        }
      }

      // Reset participant's weekly posts
      participant.currentWeekPosts = 0;
      participant.hasLoserBadge = !won;
    }

    // Update week start
    challenge.currentWeekStart = newWeekStart;
    await challenge.save();
    processed++;
  }

  return NextResponse.json({ processed, weekStart: newWeekStart });
}
