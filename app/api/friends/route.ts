import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import FriendRequestModel from "@/models/FriendRequest";
import UserModel from "@/models/User";

// GET - fetch pending requests
export async function GET(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  const incoming = await FriendRequestModel.find({
    to: user!._id,
    status: "pending",
  }).populate("from", "username displayName photoURL hasLoserBadge");

  const outgoing = await FriendRequestModel.find({
    from: user!._id,
    status: "pending",
  }).populate("to", "username displayName photoURL");

  return NextResponse.json({ incoming, outgoing });
}

// POST - send friend request
export async function POST(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  const { toUsername } = await req.json();
  const targetUser = await UserModel.findOne({ username: toUsername.toLowerCase() });

  if (!targetUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (targetUser._id.toString() === user!._id.toString()) {
    return NextResponse.json({ error: "Cannot add yourself" }, { status: 400 });
  }

  // Check if already friends
  if (user!.friends.includes(targetUser._id)) {
    return NextResponse.json({ error: "Already friends" }, { status: 409 });
  }

  // Check if request already exists
  const existing = await FriendRequestModel.findOne({
    $or: [
      { from: user!._id, to: targetUser._id },
      { from: targetUser._id, to: user!._id },
    ],
    status: "pending",
  });

  if (existing) {
    return NextResponse.json({ error: "Request already exists" }, { status: 409 });
  }

  const request = await FriendRequestModel.create({
    from: user!._id,
    to: targetUser._id,
  });

  // Fire notification (non-blocking)
  import("@/lib/notifications").then(({ notifyFriendRequest }) =>
    notifyFriendRequest(targetUser._id.toString(), user!)
  );

  return NextResponse.json({ request }, { status: 201 });
}
