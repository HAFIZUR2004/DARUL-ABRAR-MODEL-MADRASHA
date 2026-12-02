import { NextResponse } from "next/server";

import { dbConnect } from "@/lib/mongodb";
import LeaveRequest from "@/models/LeaveRequest";

export const runtime = "nodejs";

/* =========================================================
   GET ALL LEAVE REQUESTS
========================================================= */

export async function GET() {
  try {
    await dbConnect();

    const requests = await LeaveRequest.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error(
      "Admin Leave GET Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "ছুটির আবেদনগুলো লোড করা যায়নি।",
      },
      { status: 500 }
    );
  }
}