import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import UserModel from "@/models/User";
import WeeklyResultModel from "@/models/WeeklyResult";

export async function GET(
  req: NextRequest,
  { params }: { params: { username: string } }
) {
  const { error } = await getAuthenticatedUser(req);
  if (error) return error;

  const user = await UserModel.findOne({ username: params.username.toLowerCase() })
    .select("-uid")
    .populate("friends", "username displayName photoURL hasLoserBadge");

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Get recent weekly results for profile stats
  const recentResults = await WeeklyResultModel.find({ userId: user._id })
    .sort({ weekStart: -1 })
    .limit(8);

  return NextResponse.json({ user, recentResults });
}
