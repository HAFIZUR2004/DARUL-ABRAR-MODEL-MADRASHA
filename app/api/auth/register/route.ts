import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import User from "@/models/User";
import { hashPassword } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    await dbConnect();

    const body = await req.json();
    const { name, email, password, id } = body;

    /* ---------- Validation ---------- */
    if (!name?.trim()) {
      return NextResponse.json(
        { success: false, message: "নাম দিন।" },
        { status: 400 }
      );
    }
    if (!email?.trim()) {
      return NextResponse.json(
        { success: false, message: "ইমেইল দিন।" },
        { status: 400 }
      );
    }
    if (!id?.trim()) {
      return NextResponse.json(
        { success: false, message: "আইডি দিন।" },
        { status: 400 }
      );
    }
    if (!password || password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedId = id.trim();

    /* ---------- Already exists? ---------- */
    const existingEmail = await User.findOne({
      email: normalizedEmail,
    });
    if (existingEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "এই ইমেইল দিয়ে ইতিমধ্যে অ্যাকাউন্ট আছে।",
        },
        { status: 409 }
      );
    }

    const existingId = await User.findOne({ id: normalizedId });
    if (existingId) {
      return NextResponse.json(
        {
          success: false,
          message: "এই আইডি দিয়ে ইতিমধ্যে অ্যাকাউন্ট আছে।",
        },
        { status: 409 }
      );
    }

    /* ---------- Create as PENDING ---------- */
    const hashed = await hashPassword(password);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashed,
      id: normalizedId,
      role: "pending",        // ✅ সবাই pending
      isApproved: false,      // ✅ approve হলে true হবে
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "রেজিস্ট্রেশন সফল হয়েছে। Admin approve করার পর লগইন করতে পারবেন।",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          userId: user.id,
          isApproved: user.isApproved,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("REGISTER ERROR:", error);
    return NextResponse.json(
      {
        success: false,
        message: error?.message || "রেজিস্ট্রেশন ব্যর্থ।",
      },
      { status: 500 }
    );
  }
}