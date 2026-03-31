import mongoose, { Schema, Document, Model } from "mongoose";

export interface IWeeklyResult extends Document {
  challengeId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  weekStart: Date;
  weekEnd: Date;
  totalPosts: number;
  targetPosts: number;
  followersStart: number;
  followersEnd: number;
  followersGained: number;
  won: boolean;
  createdAt: Date;
}

const WeeklyResultSchema = new Schema<IWeeklyResult>(
  {
    challengeId: { type: Schema.Types.ObjectId, ref: "Challenge", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    weekStart: { type: Date, required: true },
    weekEnd: { type: Date, required: true },
    totalPosts: { type: Number, required: true },
    targetPosts: { type: Number, required: true },
    followersStart: { type: Number, default: 0 },
    followersEnd: { type: Number, default: 0 },
    followersGained: { type: Number, default: 0 },
    won: { type: Boolean, required: true },
  },
  { timestamps: true }
);

WeeklyResultSchema.index({ userId: 1, challengeId: 1, weekStart: -1 });

const WeeklyResultModel: Model<IWeeklyResult> =
  mongoose.models.WeeklyResult ||
  mongoose.model<IWeeklyResult>("WeeklyResult", WeeklyResultSchema);

export default WeeklyResultModel;
