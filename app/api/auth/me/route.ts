import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import User from "@/models/User";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    await dbConnect();

    const payload = await getCurrentUser();

    if (!payload) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 }
      );
    }

    const user = await User.findOne({ id: payload.userId })
      .select("-password")
      .lean();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    /* ✅ Pending / unapproved = 403 */
    if (user.role === "pending" || user.isApproved === false) {
      return NextResponse.json(
        { success: false, message: "Account not approved" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        userId: user.id,
        isApproved: user.isApproved,
      },
    });
  } catch (error) {
    console.error("ME error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch user" },
      { status: 500 }
    );
  }
}