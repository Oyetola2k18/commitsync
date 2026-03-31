import mongoose, { Schema, Document, Model } from "mongoose";

export type NotificationType =
  | "friend_request"
  | "friend_accepted"
  | "challenge_invite"
  | "challenge_accepted"
  | "challenge_declined"
  | "weekly_result"
  | "loser_badge"
  | "streak_milestone";

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  relatedId?: mongoose.Types.ObjectId; // challenge/friend/request id
  relatedModel?: string;
  fromUser?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    relatedId: { type: Schema.Types.ObjectId },
    relatedModel: { type: String },
    fromUser: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

NotificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

const NotificationModel: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);

export default NotificationModel;
