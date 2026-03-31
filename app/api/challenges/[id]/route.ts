import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import ChallengeModel from "@/models/Challenge";
import { startOfWeek } from "date-fns";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await getAuthenticatedUser(req);
  if (error) return error;

  const challenge = await ChallengeModel.findById(params.id)
    .populate("creator", "username displayName photoURL hasLoserBadge streakCount totalWins totalLosses")
    .populate("challenger", "username displayName photoURL hasLoserBadge streakCount totalWins totalLosses");

  if (!challenge) {
    return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
  }

  return NextResponse.json({ challenge });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  const { action } = await req.json();
  const challenge = await ChallengeModel.findById(params.id);

  if (!challenge) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (action === "accept") {
    if (challenge.challenger.toString() !== user!._id.toString()) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }
    challenge.status = "active";
    challenge.startDate = new Date();
    challenge.currentWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });

    const participant = challenge.participants.find(
      (p) => p.userId.toString() === user!._id.toString()
    );
    if (participant) participant.accepted = true;

    await challenge.save();

    // Notify the creator
    import("@/lib/notifications").then(({ notifyChallengeAccepted }) =>
      notifyChallengeAccepted(challenge.creator.toString(), user!, challenge)
    );

    return NextResponse.json({ challenge });
  }

  if (action === "decline") {
    challenge.status = "declined";
    await challenge.save();
    return NextResponse.json({ challenge });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
