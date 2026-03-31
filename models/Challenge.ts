import mongoose, { Schema, Document, Model } from "mongoose";

interface ChallengeParticipant {
  userId: mongoose.Types.ObjectId;
  currentWeekPosts: number;
  currentFollowers: number;
  hasLoserBadge: boolean;
  accepted: boolean;
}

export interface IChallenge extends Document {
  title: string;
  description?: string;
  platform: string;
  targetPosts: number;
  creator: mongoose.Types.ObjectId;
  challenger: mongoose.Types.ObjectId;
  status: "pending" | "active" | "completed" | "declined";
  startDate: Date;
  currentWeekStart: Date;
  participants: ChallengeParticipant[];
  createdAt: Date;
  updatedAt: Date;
}

const ChallengeParticipantSchema = new Schema<ChallengeParticipant>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  currentWeekPosts: { type: Number, default: 0 },
  currentFollowers: { type: Number, default: 0 },
  hasLoserBadge: { type: Boolean, default: false },
  accepted: { type: Boolean, default: false },
});

const ChallengeSchema = new Schema<IChallenge>(
  {
    title: { type: String, required: true, maxlength: 100 },
    description: { type: String, maxlength: 500 },
    platform: { type: String, required: true },
    targetPosts: { type: Number, required: true, min: 1 },
    creator: { type: Schema.Types.ObjectId, ref: "User", required: true },
    challenger: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["pending", "active", "completed", "declined"],
      default: "pending",
    },
    startDate: { type: Date },
    currentWeekStart: { type: Date },
    participants: [ChallengeParticipantSchema],
  },
  { timestamps: true }
);

const ChallengeModel: Model<IChallenge> =
  mongoose.models.Challenge ||
  mongoose.model<IChallenge>("Challenge", ChallengeSchema);

export default ChallengeModel;
