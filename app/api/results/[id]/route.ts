import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Result from "@/models/Result";
import mongoose from "mongoose";

export const runtime = "nodejs";

function calculateGrade(percentage: number): string {
  if (percentage >= 80) return "A+";
  if (percentage >= 70) return "A";
  if (percentage >= 60) return "A-";
  if (percentage >= 50) return "B";
  if (percentage >= 40) return "C";
  if (percentage >= 33) return "D";
  return "F";
}

/* =====================================================
   GET single result
===================================================== */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid ID" },
        { status: 400 }
      );
    }

    const result = await Result.findById(id).lean();

    if (!result) {
      return NextResponse.json(
        { success: false, error: "Result not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("GET result error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch" },
      { status: 500 }
    );
  }
}

/* =====================================================
   PATCH — Update Result
===================================================== */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid ID" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const subjects = body.subjects;

    if (!Array.isArray(subjects) || subjects.length === 0) {
      return NextResponse.json(
        { success: false, error: "Subjects required" },
        { status: 400 }
      );
    }

    let totalMarks = 0;
    let obtainedTotal = 0;
    let hasFailed = false;

    const processedSubjects = subjects.map((s: any) => {
      const full = Number(s.fullMarks) || 0;
      const obtained = Number(s.obtainedMarks) || 0;

      totalMarks += full;
      obtainedTotal += obtained;

      const subPercent = full > 0 ? (obtained / full) * 100 : 0;
      const subGrade = calculateGrade(subPercent);

      if (subGrade === "F") hasFailed = true;

      return {
        subjectName: String(s.subjectName).trim(),
        fullMarks: full,
        obtainedMarks: obtained,
        grade: subGrade,
      };
    });

    const percentage =
      totalMarks > 0 ? (obtainedTotal / totalMarks) * 100 : 0;
    const finalGrade = calculateGrade(percentage);
    const status = hasFailed || finalGrade === "F" ? "fail" : "pass";

    const updated = await Result.findByIdAndUpdate(
      id,
      {
        $set: {
          examName: body.examName,
          examYear: body.examYear,
          subjects: processedSubjects,
          totalMarks,
          obtainedTotal,
          percentage: Number(percentage.toFixed(2)),
          grade: finalGrade,
          status,
        },
      },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Result not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Result updated",
    });
  } catch (error) {
    console.error("PATCH result error:", error);
    return NextResponse.json(
      { success: false, error: "Update failed" },
      { status: 500 }
    );
  }
}

/* =====================================================
   DELETE
===================================================== */
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid ID" },
        { status: 400 }
      );
    }

    const deleted = await Result.findByIdAndDelete(id).lean();

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Result deleted",
    });
  } catch (error) {
    console.error("DELETE result error:", error);
    return NextResponse.json(
      { success: false, error: "Delete failed" },
      { status: 500 }
    );
  }
}