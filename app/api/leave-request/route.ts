import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import LeaveRequest from "@/models/LeaveRequest";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

/* =========================================================
   GET: My leave requests
========================================================= */
export async function GET() {
  try {
    const user = await getCurrentUser();

    /* ---------- DEBUG LOGS ---------- */
    console.log("👤 User:", user);

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Login করুন।" },
        { status: 401 }
      );
    }

    await dbConnect();

    console.log("📧 Email:", user.email);

    const requests = await LeaveRequest.find({
      studentEmail: user.email.toLowerCase(),
    })
      .sort({ createdAt: -1 })
      .lean();

    console.log("📋 Count:", requests.length);

    return NextResponse.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("GET Leave Error:", error);
    return NextResponse.json(
      { success: false, error: "আবেদন লোড করা যায়নি।" },
      { status: 500 }
    );
  }
}

/* =========================================================
   POST: Create leave request
========================================================= */
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Login করুন।" },
        { status: 401 }
      );
    }

    await dbConnect();

    const body = await req.json();
    const { fromDate, toDate, leaveType, reason } = body;

    /* ---------- Validation ---------- */
    if (!fromDate || !toDate) {
      return NextResponse.json(
        { success: false, error: "ছুটির তারিখ নির্বাচন করুন।" },
        { status: 400 }
      );
    }
    if (!leaveType?.trim()) {
      return NextResponse.json(
        { success: false, error: "ছুটির ধরণ নির্বাচন করুন।" },
        { status: 400 }
      );
    }
    if (!reason?.trim()) {
      return NextResponse.json(
        { success: false, error: "ছুটির কারণ লিখুন।" },
        { status: 400 }
      );
    }

    const start = new Date(fromDate);
    const end = new Date(toDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return NextResponse.json(
        { success: false, error: "তারিখ সঠিক নয়।" },
        { status: 400 }
      );
    }
    if (start > end) {
      return NextResponse.json(
        {
          success: false,
          error: "শুরুর তারিখ শেষের তারিখের পরে হতে পারবে না।",
        },
        { status: 400 }
      );
    }

    /* ---------- Create ---------- */
    const leave = await LeaveRequest.create({
      studentId: user.userId,
      studentEmail: user.email.toLowerCase(),
      studentNameEn: user.name,
      studentNameBn: "",
      admissionId: "",
      fromDate: start,
      toDate: end,
      leaveType: leaveType.trim(),
      reason: reason.trim(),
      status: "pending",
      adminNote: "",
    });

    return NextResponse.json(
      {
        success: true,
        message: "আপনার ছুটির আবেদন সফলভাবে জমা হয়েছে।",
        data: leave,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST Leave Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "আবেদন জমা দেওয়া যায়নি।",
      },
      { status: 500 }
    );
  }
}