import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import ProgressLogModel from "@/models/ProgressLog";
import ChallengeModel from "@/models/Challenge";
import { startOfDay } from "date-fns";

export async function GET(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  const challengeId = req.nextUrl.searchParams.get("challengeId");
  const query: any = { userId: user!._id };
  if (challengeId) query.challengeId = challengeId;

  const logs = await ProgressLogModel.find(query)
    .sort({ date: -1 })
    .limit(30);

  return NextResponse.json({ logs });
}

export async function POST(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  const { challengeId, postsCount, followerCount, notes } = await req.json();

  if (!challengeId || postsCount === undefined || followerCount === undefined) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const challenge = await ChallengeModel.findById(challengeId);
  if (!challenge || challenge.status !== "active") {
    return NextResponse.json({ error: "Challenge not active" }, { status: 400 });
  }

  const isParticipant = challenge.participants.some(
    (p) => p.userId.toString() === user!._id.toString()
  );
  if (!isParticipant) {
    return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  }

  const today = startOfDay(new Date());

  // Upsert today's log
  const log = await ProgressLogModel.findOneAndUpdate(
    { userId: user!._id, challengeId, date: today },
    { postsCount, followerCount, notes },
    { upsert: true, new: true }
  );

  // Update participant's current week posts by summing logs this week
  const weekLogs = await ProgressLogModel.find({
    userId: user!._id,
    challengeId,
    date: { $gte: challenge.currentWeekStart },
  });

  const weekTotal = weekLogs.reduce((sum, l) => sum + l.postsCount, 0);

  await ChallengeModel.updateOne(
    { _id: challengeId, "participants.userId": user!._id },
    {
      $set: {
        "participants.$.currentWeekPosts": weekTotal,
        "participants.$.currentFollowers": followerCount,
      },
    }
  );

  return NextResponse.json({ log, weekTotal });
}
