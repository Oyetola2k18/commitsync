import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import { uploadProfilePicture } from "@/lib/cloudinary";

export async function GET(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const { error, user } = await getAuthenticatedUser(req);
  if (error) return error;

  const { displayName, bio, photoBase64 } = await req.json();

  if (displayName) user!.displayName = displayName;
  if (bio !== undefined) user!.bio = bio;

  if (photoBase64) {
    try {
      const photoURL = await uploadProfilePicture(photoBase64, user!.uid);
      user!.photoURL = photoURL;
    } catch (e) {
      console.error("Upload failed:", e);
    }
  }

  await user!.save();
  return NextResponse.json({ user });
}
