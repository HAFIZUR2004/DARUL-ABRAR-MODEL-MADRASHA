import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Result from "@/models/Result";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    await dbConnect();

    const payload = await getCurrentUser();

    /* ═══════ DEBUG LOGS ═══════ */
    console.log("══════════════════════════════════");
    console.log("1. JWT payload:", payload);
    console.log("2. payload.userId:", JSON.stringify(payload?.userId));
    console.log("══════════════════════════════════");

    if (!payload) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    /* ═══════ CHECK DB ═══════ */
    const allResults = await Result.find({})
      .select("studentId")
      .lean();
    console.log("3. All studentIds in DB:");
    allResults.forEach((r) => {
      console.log(`   → ${JSON.stringify(r.studentId)}`);
    });

    /* ═══════ MAIN QUERY ═══════ */
    const results = await Result.find({
      studentId: payload.userId,
    })
      .sort({ createdAt: -1 })
      .lean();

    console.log("4. Results found:", results.length);
    console.log("══════════════════════════════════");

    return NextResponse.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error("Student results error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch results" },
      { status: 500 }
    );
  }
}