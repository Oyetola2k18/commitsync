import { NextRequest, NextResponse } from "next/server";
import { verifyIdToken } from "@/lib/firebase/admin";
import connectDB from "@/lib/db/connect";
import UserModel from "@/models/User";

export async function getAuthenticatedUser(req: NextRequest) {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }), user: null };
  }

  const token = authHeader.split("Bearer ")[1];
  try {
    const decoded = await verifyIdToken(token);
    await connectDB();
    const user = await UserModel.findOne({ uid: decoded.uid });
    if (!user) {
      return { error: NextResponse.json({ error: "User not found" }, { status: 404 }), user: null };
    }
    return { error: null, user, uid: decoded.uid };
  } catch {
    return { error: NextResponse.json({ error: "Invalid token" }, { status: 401 }), user: null };
  }
}

export async function getFirebaseUser(req: NextRequest) {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }), decoded: null };
  }
  const token = authHeader.split("Bearer ")[1];
  try {
    const decoded = await verifyIdToken(token);
    return { error: null, decoded };
  } catch {
    return { error: NextResponse.json({ error: "Invalid token" }, { status: 401 }), decoded: null };
  }
}
