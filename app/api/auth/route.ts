import { NextRequest, NextResponse } from "next/server";
import { getFirebaseUser } from "@/lib/auth-middleware";
import connectDB from "@/lib/db/connect";
import UserModel from "@/models/User";

export async function POST(req: NextRequest) {
  const { error, decoded } = await getFirebaseUser(req);
  if (error) return error;

  await connectDB();

  const existing = await UserModel.findOne({ uid: decoded!.uid });
  if (existing) {
    return NextResponse.json({ user: existing, isNew: false });
  }

  // Return signal that user needs to set up profile
  return NextResponse.json({ user: null, isNew: true, uid: decoded!.uid, email: decoded!.email });
}
