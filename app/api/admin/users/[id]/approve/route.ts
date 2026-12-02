import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import User from "@/models/User";
import { getCurrentUser } from "@/lib/auth";
import mongoose from "mongoose";

export const runtime = "nodejs";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const payload = await getCurrentUser();
    if (!payload || payload.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Admin only" },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid user ID" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { role } = body;

    if (!["admin", "student", "teacher"].includes(role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Role must be admin, student or teacher",
        },
        { status: 400 }
      );
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { $set: { role, isApproved: true } },
      { new: true }
    )
      .select("-password")
      .lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Role set to ${role} & approved`,
      data: updated,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "Approve failed" },
      { status: 500 }
    );
  }
}