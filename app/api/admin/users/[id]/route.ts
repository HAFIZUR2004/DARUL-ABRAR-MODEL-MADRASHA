import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/mongodb";
import User from "@/models/User";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/* =========================================================
   TYPES
========================================================= */

type UserRole =
  | "pending"
  | "student"
  | "teacher"
  | "admin"
  | "super_admin";

/* =========================================================
   ROLE VALIDATOR
========================================================= */

function isAllowedRole(
  role: string
): role is "student" | "teacher" | "admin" {
  return (
    role === "student" ||
    role === "teacher" ||
    role === "admin"
  );
}

/* =========================================================
   CHECK ADMIN
========================================================= */

async function checkAdmin() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return {
      allowed: false as const,
      status: 401,
      message: "Unauthorized",
      currentUser: null,
    };
  }

  const allowedAdminRoles = ["admin", "super_admin"];

  if (
    !currentUser.role ||
    !allowedAdminRoles.includes(currentUser.role)
  ) {
    return {
      allowed: false as const,
      status: 403,
      message: "You do not have permission to manage users",
      currentUser,
    };
  }

  return {
    allowed: true as const,
    currentUser,
  };
}

/* =========================================================
   PATCH - UPDATE USER ROLE & APPROVE
========================================================= */

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    /* -----------------------------------------------------
       ADMIN CHECK
    ----------------------------------------------------- */
    const auth = await checkAdmin();

    if (!auth.allowed) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    /* -----------------------------------------------------
       PARAMS & ID VALIDATION
    ----------------------------------------------------- */
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid user ID" },
        { status: 400 }
      );
    }

    /* -----------------------------------------------------
       REQUEST BODY & VALIDATE ROLE
    ----------------------------------------------------- */
    const body = await request.json();
    const newRole = String(body?.role || "").trim().toLowerCase();

    if (!isAllowedRole(newRole)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid role. Allowed: student, teacher, admin",
        },
        { status: 400 }
      );
    }

    /* -----------------------------------------------------
       FIND USER
    ----------------------------------------------------- */
    const user = await User.findById(id);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    /* -----------------------------------------------------
       PREVENT ADMIN FROM CHANGING OWN ROLE
    ----------------------------------------------------- */
    if (
      auth.currentUser?.userId &&
      String(auth.currentUser.userId) === String(user._id)
    ) {
      return NextResponse.json(
        { success: false, message: "নিজের role পরিবর্তন করা যাবে না" },
        { status: 400 }
      );
    }

    /* -----------------------------------------------------
       PREVENT CHANGING SUPER ADMIN
    ----------------------------------------------------- */
    if (user.role === "super_admin") {
      return NextResponse.json(
        { success: false, message: "Super Admin-এর role পরিবর্তন করা যাবে না" },
        { status: 403 }
      );
    }

    /* -----------------------------------------------------
       UPDATE ROLE & AUTO APPROVE
    ----------------------------------------------------- */
    user.role = newRole;
    user.isApproved = true; // ✅ অটোমেটিক Approve হয়ে যাবে

    await user.save();

    console.log("USER ROLE UPDATED & APPROVED:", {
      id: String(user._id),
      email: user.email,
      role: user.role,
    });

    /* -----------------------------------------------------
       RESPONSE
    ----------------------------------------------------- */
    return NextResponse.json(
      {
        success: true,
        message: "User role updated and approved successfully",
        data: {
          _id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          isApproved: user.isApproved, // ✅ ফ্রন্টএন্ডে পাঠানোর জন্য
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to update user",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   DELETE USER
========================================================= */

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    /* -----------------------------------------------------
       ADMIN CHECK
    ----------------------------------------------------- */
    const auth = await checkAdmin();

    if (!auth.allowed) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    /* -----------------------------------------------------
       PARAMS & ID VALIDATION
    ----------------------------------------------------- */
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid user ID" },
        { status: 400 }
      );
    }

    /* -----------------------------------------------------
       FIND USER
    ----------------------------------------------------- */
    const user = await User.findById(id);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    /* -----------------------------------------------------
       PREVENT SELF DELETE
    ----------------------------------------------------- */
    if (
      auth.currentUser?.userId &&
      String(auth.currentUser.userId) === String(user._id)
    ) {
      return NextResponse.json(
        { success: false, message: "নিজের account delete করা যাবে না" },
        { status: 400 }
      );
    }

    /* -----------------------------------------------------
       PREVENT DELETE SUPER ADMIN
    ----------------------------------------------------- */
    if (user.role === "super_admin") {
      return NextResponse.json(
        { success: false, message: "Super Admin account delete করা যাবে না" },
        { status: 403 }
      );
    }

    /* -----------------------------------------------------
       DELETE
    ----------------------------------------------------- */
    await User.findByIdAndDelete(id);

    console.log("USER DELETED:", { id, email: user.email });

    /* -----------------------------------------------------
       RESPONSE
    ----------------------------------------------------- */
    return NextResponse.json(
      { success: true, message: "User deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/admin/users/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to delete user",
      },
      { status: 500 }
    );
  }
}