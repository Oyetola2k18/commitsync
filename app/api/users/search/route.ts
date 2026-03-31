import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import UserModel from "@/models/User";

export async function GET(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  const q = req.nextUrl.searchParams.get("q");
  if (!q || q.length < 2) {
    return NextResponse.json({ users: [] });
  }

  const users = await UserModel.find({
    username: { $regex: q.toLowerCase(), $options: "i" },
    _id: { $ne: user!._id },
  })
    .select("username displayName photoURL hasLoserBadge streakCount")
    .limit(10);

  return NextResponse.json({ users });
}
