import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import ChallengeModel from "@/models/Challenge";
import UserModel from "@/models/User";
import { startOfWeek } from "date-fns";

export async function GET(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  const status = req.nextUrl.searchParams.get("status") || "active";

  const challenges = await ChallengeModel.find({
    $or: [{ creator: user!._id }, { challenger: user!._id }],
    status,
  })
    .populate("creator", "username displayName photoURL hasLoserBadge")
    .populate("challenger", "username displayName photoURL hasLoserBadge")
    .sort({ createdAt: -1 });

  return NextResponse.json({ challenges });
}

export async function POST(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  const { title, description, platform, targetPosts, challengerUsername } =
    await req.json();

  if (!title || !platform || !targetPosts || !challengerUsername) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const challenger = await UserModel.findOne({
    username: challengerUsername.toLowerCase(),
  });

  if (!challenger) {
    return NextResponse.json({ error: "Challenger not found" }, { status: 404 });
  }

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });

  const challenge = await ChallengeModel.create({
    title,
    description,
    platform,
    targetPosts,
    creator: user!._id,
    challenger: challenger._id,
    status: "pending",
    currentWeekStart: weekStart,
    participants: [
      { userId: user!._id, currentWeekPosts: 0, currentFollowers: 0, hasLoserBadge: false, accepted: true },
      { userId: challenger._id, currentWeekPosts: 0, currentFollowers: 0, hasLoserBadge: false, accepted: false },
    ],
  });

  await challenge.populate("creator challenger", "username displayName photoURL");

  // Notify challenger (non-blocking)
  import("@/lib/notifications").then(({ notifyChallengeInvite }) =>
    notifyChallengeInvite(challenger._id.toString(), user!, challenge)
  );

  return NextResponse.json({ challenge }, { status: 201 });
}
