import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  uid: string;
  email: string;
  username: string;
  displayName: string;
  photoURL?: string;
  bio?: string;
  friends: mongoose.Types.ObjectId[];
  hasLoserBadge: boolean;
  streakCount: number;
  totalWins: number;
  totalLosses: number;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    uid: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    username: {
      type: String,
      required: true,
      unique: true,
      minlength: 3,
      maxlength: 20,
      match: /^[a-zA-Z0-9_]+$/,
    },
    displayName: { type: String, required: true },
    photoURL: { type: String },
    bio: { type: String, maxlength: 160 },
    friends: [{ type: Schema.Types.ObjectId, ref: "User" }],
    hasLoserBadge: { type: Boolean, default: false },
    streakCount: { type: Number, default: 0 },
    totalWins: { type: Number, default: 0 },
    totalLosses: { type: Number, default: 0 },
  },
  { timestamps: true }
);

UserSchema.index({ username: "text" });

const UserModel: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default UserModel;
