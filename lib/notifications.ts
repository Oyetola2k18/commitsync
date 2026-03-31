import connectDB from "@/lib/db/connect";
import NotificationModel, { NotificationType } from "@/models/Notification";
import mongoose from "mongoose";

interface CreateNotifOptions {
  userId: string | mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  fromUser?: string | mongoose.Types.ObjectId;
  relatedId?: string | mongoose.Types.ObjectId;
  relatedModel?: string;
}

export async function createNotification(opts: CreateNotifOptions) {
  try {
    await connectDB();
    await NotificationModel.create({
      userId: opts.userId,
      type: opts.type,
      title: opts.title,
      message: opts.message,
      fromUser: opts.fromUser,
      relatedId: opts.relatedId,
      relatedModel: opts.relatedModel,
    });
  } catch (err) {
    console.error("Failed to create notification:", err);
    // Non-fatal — don't throw
  }
}

// Convenience wrappers
export async function notifyFriendRequest(toUserId: string, fromUser: any) {
  await createNotification({
    userId: toUserId,
    type: "friend_request",
    title: "Friend Request",
    message: `@${fromUser.username} wants to be your accountability partner`,
    fromUser: fromUser._id,
  });
}

export async function notifyFriendAccepted(toUserId: string, fromUser: any) {
  await createNotification({
    userId: toUserId,
    type: "friend_accepted",
    title: "Friend Request Accepted",
    message: `@${fromUser.username} accepted your friend request 🤝`,
    fromUser: fromUser._id,
  });
}

export async function notifyChallengeInvite(toUserId: string, fromUser: any, challenge: any) {
  await createNotification({
    userId: toUserId,
    type: "challenge_invite",
    title: "Challenge Invite ⚔️",
    message: `@${fromUser.username} challenged you: "${challenge.title}" — ${challenge.targetPosts} posts/week`,
    fromUser: fromUser._id,
    relatedId: challenge._id,
    relatedModel: "Challenge",
  });
}

export async function notifyChallengeAccepted(toUserId: string, fromUser: any, challenge: any) {
  await createNotification({
    userId: toUserId,
    type: "challenge_accepted",
    title: "Challenge Accepted 🔥",
    message: `@${fromUser.username} accepted your challenge "${challenge.title}". Game on!`,
    fromUser: fromUser._id,
    relatedId: challenge._id,
    relatedModel: "Challenge",
  });
}

export async function notifyWeeklyResult(userId: string, won: boolean, posts: number, target: number) {
  await createNotification({
    userId,
    type: won ? "weekly_result" : "loser_badge",
    title: won ? "Week Won! 🏆" : "Week Lost 😬",
    message: won
      ? `You hit your target with ${posts}/${target} posts. Streak extended!`
      : `You finished with ${posts}/${target} posts. You now have the Loser Badge. Fix it next week.`,
  });
}

export async function notifyStreakMilestone(userId: string, streak: number) {
  if (![3, 5, 10, 20].includes(streak)) return;
  await createNotification({
    userId,
    type: "streak_milestone",
    title: `${streak}-Week Streak! 🔥`,
    message: `You've won ${streak} weeks in a row. You're on fire!`,
  });
}
