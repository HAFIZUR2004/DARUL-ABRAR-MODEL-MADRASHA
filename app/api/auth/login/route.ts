import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import User from "@/models/User";
import {
  verifyPassword,
  generateToken,
  getAuthCookieOptions,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    await dbConnect();

    const body = await req.json();
    const { id, password } = body;

    /* ---------- Validation ---------- */
    if (!id?.trim() || !password) {
      return NextResponse.json(
        { success: false, message: "আইডি এবং পাসওয়ার্ড দিন।" },
        { status: 400 }
      );
    }

    /* ---------- Find user ---------- */
    const user = await User.findOne({ id: id.trim() });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "আইডি বা পাসওয়ার্ড ভুল।" },
        { status: 401 }
      );
    }

    /* ---------- Verify password ---------- */
    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "আইডি বা পাসওয়ার্ড ভুল।" },
        { status: 401 }
      );
    }

    /* ---------- BLOCK pending / unapproved ---------- */
    if (user.role === "pending" || user.isApproved === false) {
      return NextResponse.json(
        {
          success: false,
          message:
            "আপনার অ্যাকাউন্ট এখনো Admin approve করেনি। Admin এর সাথে যোগাযোগ করুন।",
        },
        { status: 403 }
      );
    }

    /* ---------- Generate token ---------- */
    const token = generateToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    /* ---------- Response ---------- */
    const response = NextResponse.json(
      {
        success: true,
        message: "লগইন সফল হয়েছে।",
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          userId: user.id,
          isApproved: user.isApproved,
        },
      },
      { status: 200 }
    );

    response.cookies.set(
      "auth_token",
      token,
      getAuthCookieOptions()
    );

    return response;
  } catch (error: any) {
    console.error("LOGIN ERROR:", error);
    return NextResponse.json(
      {
        success: false,
        message: error?.message || "লগইন ব্যর্থ।",
      },
      { status: 500 }
    );
  }
}