import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import User from "@/models/User";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await dbConnect();

    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const allowedRoles = ["admin", "super_admin", "superadmin"];

    if (
      currentUser.role &&
      !allowedRoles.includes(currentUser.role)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "You do not have permission to manage users",
        },
        { status: 403 }
      );
    }

    const users = await User.find({})
      .select(
        "_id name email id role isApproved createdAt updatedAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: JSON.parse(JSON.stringify(users)),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/admin/users error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to load users",
      },
      { status: 500 }
    );
  }
}