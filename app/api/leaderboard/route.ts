import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import UserModel from "@/models/User";
import connectDB from "@/lib/db/connect";

export async function GET(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  await connectDB();

  // Get full user doc with populated friends
  const fullUser = await UserModel.findById(user!._id).populate(
    "friends",
    "username displayName photoURL hasLoserBadge streakCount totalWins totalLosses"
  );

  const friendIds = fullUser?.friends?.map((f: any) => f._id) || [];

  // Include self + friends
  const allUsers = [
    {
      _id: user!._id,
      username: user!.username,
      displayName: user!.displayName,
      photoURL: user!.photoURL,
      hasLoserBadge: user!.hasLoserBadge,
      streakCount: user!.streakCount,
      totalWins: user!.totalWins,
      totalLosses: user!.totalLosses,
      isMe: true,
    },
    ...(fullUser?.friends || []).map((f: any) => ({ ...f.toObject(), isMe: false })),
  ];

  // Sort by wins desc, then by losses asc
  allUsers.sort((a, b) => {
    if (b.totalWins !== a.totalWins) return b.totalWins - a.totalWins;
    return a.totalLosses - b.totalLosses;
  });

  const ranked = allUsers.map((u, i) => ({ ...u, rank: i + 1 }));

  return NextResponse.json({ leaderboard: ranked });
}
