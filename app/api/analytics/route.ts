import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import WeeklyResultModel from "@/models/WeeklyResult";
import ProgressLogModel from "@/models/ProgressLog";
import connectDB from "@/lib/db/connect";
import { startOfMonth, endOfMonth, subMonths, format } from "date-fns";

export async function GET(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  await connectDB();

  const monthsBack = parseInt(req.nextUrl.searchParams.get("months") || "3");

  // Build monthly buckets
  const monthlyData = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    const start = startOfMonth(date);
    const end = endOfMonth(date);

    const results = await WeeklyResultModel.find({
      userId: user!._id,
      weekStart: { $gte: start, $lte: end },
    }).populate("challengeId", "title platform");

    const wins = results.filter((r) => r.won).length;
    const losses = results.filter((r) => !r.won).length;
    const totalPosts = results.reduce((s, r) => s + r.totalPosts, 0);
    const followersGained = results.reduce((s, r) => s + (r.followersGained || 0), 0);
    const bestWeekPosts = results.length ? Math.max(...results.map((r) => r.totalPosts)) : 0;

    monthlyData.push({
      month: format(date, "MMM yyyy"),
      monthShort: format(date, "MMM"),
      wins,
      losses,
      totalPosts,
      followersGained,
      bestWeekPosts,
      winRate: wins + losses > 0 ? Math.round((wins / (wins + losses)) * 100) : 0,
      weekCount: results.length,
    });
  }

  // Per-challenge stats
  const allResults = await WeeklyResultModel.find({ userId: user!._id })
    .populate("challengeId", "title platform targetPosts")
    .sort({ weekStart: -1 });

  const challengeMap = new Map<string, any>();
  for (const r of allResults) {
    if (!r.challengeId) continue;
    const cid = r.challengeId._id.toString();
    if (!challengeMap.has(cid)) {
      challengeMap.set(cid, {
        challenge: r.challengeId,
        wins: 0,
        losses: 0,
        totalPosts: 0,
        followersGained: 0,
      });
    }
    const entry = challengeMap.get(cid);
    if (r.won) entry.wins++;
    else entry.losses++;
    entry.totalPosts += r.totalPosts;
    entry.followersGained += r.followersGained || 0;
  }

  const challengeStats = Array.from(challengeMap.values()).map((c) => ({
    ...c,
    winRate:
      c.wins + c.losses > 0 ? Math.round((c.wins / (c.wins + c.losses)) * 100) : 0,
  }));

  // Overall totals
  const overall = {
    totalPosts: monthlyData.reduce((s, m) => s + m.totalPosts, 0),
    totalFollowersGained: monthlyData.reduce((s, m) => s + m.followersGained, 0),
    totalWins: monthlyData.reduce((s, m) => s + m.wins, 0),
    totalLosses: monthlyData.reduce((s, m) => s + m.losses, 0),
    bestMonth: monthlyData.reduce(
      (best, m) => (m.totalPosts > (best?.totalPosts ?? 0) ? m : best),
      null as (typeof monthlyData)[0] | null
    ),
  };

  return NextResponse.json({ monthlyData, challengeStats, overall });
}
