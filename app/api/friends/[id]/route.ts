import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import FriendRequestModel from "@/models/FriendRequest";
import UserModel from "@/models/User";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  const { action } = await req.json(); // "accept" | "reject"

  const request = await FriendRequestModel.findById(params.id);
  if (!request) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }

  if (request.to.toString() !== user!._id.toString()) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  if (action === "accept") {
    request.status = "accepted";
    await request.save();

    // Add each other as friends
    await UserModel.findByIdAndUpdate(user!._id, {
      $addToSet: { friends: request.from },
    });
    await UserModel.findByIdAndUpdate(request.from, {
      $addToSet: { friends: user!._id },
    });

    // Notify the requester
    import("@/lib/notifications").then(({ notifyFriendAccepted }) =>
      notifyFriendAccepted(request.from.toString(), user!)
    );

    return NextResponse.json({ success: true, action: "accepted" });
  } else {
    request.status = "rejected";
    await request.save();
    return NextResponse.json({ success: true, action: "rejected" });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  // Remove friend
  const { friendId } = await req.json();
  await UserModel.findByIdAndUpdate(user!._id, {
    $pull: { friends: friendId },
  });
  await UserModel.findByIdAndUpdate(friendId, {
    $pull: { friends: user!._id },
  });

  return NextResponse.json({ success: true });
}
