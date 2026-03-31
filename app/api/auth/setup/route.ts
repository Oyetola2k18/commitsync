import { NextRequest, NextResponse } from "next/server";
import { getFirebaseUser } from "@/lib/auth-middleware";
import connectDB from "@/lib/db/connect";
import UserModel from "@/models/User";
import { uploadProfilePicture, getDefaultAvatar } from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  const { error, decoded } = await getFirebaseUser(req);
  if (error) return error;

  await connectDB();

  const { username, displayName, photoBase64 } = await req.json();

  if (!username || !displayName) {
    return NextResponse.json({ error: "Username and display name required" }, { status: 400 });
  }

  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  if (!usernameRegex.test(username)) {
    return NextResponse.json({ error: "Username must be 3-20 chars, letters/numbers/underscore only" }, { status: 400 });
  }

  const existing = await UserModel.findOne({ username: username.toLowerCase() });
  if (existing) {
    return NextResponse.json({ error: "Username already taken" }, { status: 409 });
  }

  let photoURL = getDefaultAvatar(username);
  if (photoBase64) {
    try {
      photoURL = await uploadProfilePicture(photoBase64, decoded!.uid);
    } catch (e) {
      console.error("Cloudinary upload failed:", e);
    }
  }

  const user = await UserModel.create({
    uid: decoded!.uid,
    email: decoded!.email,
    username: username.toLowerCase(),
    displayName,
    photoURL,
  });

  return NextResponse.json({ user }, { status: 201 });
}
