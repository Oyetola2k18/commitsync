import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import connectDB from "@/lib/db/connect";
import NotificationModel from "@/models/Notification";

export async function GET(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  await connectDB();

  const notifications = await NotificationModel.find({ userId: user!._id })
    .sort({ createdAt: -1 })
    .limit(30)
    .populate("fromUser", "username displayName photoURL");

  const unreadCount = await NotificationModel.countDocuments({
    userId: user!._id,
    read: false,
  });

  return NextResponse.json({ notifications, unreadCount });
}

export async function PATCH(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  await connectDB();

  const { notificationId, markAllRead } = await req.json();

  if (markAllRead) {
    await NotificationModel.updateMany(
      { userId: user!._id, read: false },
      { $set: { read: true } }
    );
    return NextResponse.json({ success: true });
  }

  if (notificationId) {
    await NotificationModel.findByIdAndUpdate(notificationId, { read: true });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "No action specified" }, { status: 400 });
}
