import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import WeeklyResultModel from "@/models/WeeklyResult";

export async function GET(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  const challengeId = req.nextUrl.searchParams.get("challengeId");
  const limit = parseInt(req.nextUrl.searchParams.get("limit") || "12");

  const query: any = { userId: user!._id };
  if (challengeId) query.challengeId = challengeId;

  const results = await WeeklyResultModel.find(query)
    .sort({ weekStart: -1 })
    .limit(limit)
    .populate("challengeId", "title platform targetPosts");

  const wins = results.filter((r) => r.won).length;
  const losses = results.filter((r) => !r.won).length;
  const totalFollowersGained = results.reduce((sum, r) => sum + r.followersGained, 0);
  const totalPosts = results.reduce((sum, r) => sum + r.totalPosts, 0);

  // Find best week
  const bestWeek = results.reduce(
    (best, r) => (!best || r.totalPosts > best.totalPosts ? r : best),
    null as typeof results[0] | null
  );

  return NextResponse.json({
    results,
    summary: { wins, losses, totalFollowersGained, totalPosts, bestWeek },
  });
}
