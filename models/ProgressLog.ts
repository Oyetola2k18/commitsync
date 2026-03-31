import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProgressLog extends Document {
  userId: mongoose.Types.ObjectId;
  challengeId: mongoose.Types.ObjectId;
  date: Date;
  postsCount: number;
  followerCount: number;
  notes?: string;
  createdAt: Date;
}

const ProgressLogSchema = new Schema<IProgressLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    challengeId: { type: Schema.Types.ObjectId, ref: "Challenge", required: true },
    date: { type: Date, required: true },
    postsCount: { type: Number, required: true, min: 0 },
    followerCount: { type: Number, required: true, min: 0 },
    notes: { type: String, maxlength: 280 },
  },
  { timestamps: true }
);

ProgressLogSchema.index({ userId: 1, challengeId: 1, date: -1 });

const ProgressLogModel: Model<IProgressLog> =
  mongoose.models.ProgressLog ||
  mongoose.model<IProgressLog>("ProgressLog", ProgressLogSchema);

export default ProgressLogModel;
