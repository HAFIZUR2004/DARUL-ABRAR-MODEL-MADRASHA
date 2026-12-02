import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Result from "@/models/Result";
import Student from "@/models/Student";

export const runtime = "nodejs";

/* ---------- Grade Helper ---------- */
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
   GET ALL RESULTS
===================================================== */
export async function GET(req: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");
    const examName = searchParams.get("examName");
    const examYear = searchParams.get("examYear");

    const query: Record<string, unknown> = {};

    if (studentId) query.studentId = studentId;
    if (examName) query.examName = examName;
    if (examYear) query.examYear = examYear;

    const results = await Result.find(query)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error("GET results error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch results" },
      { status: 500 }
    );
  }
}

/* =====================================================
   POST — Create Result
===================================================== */
export async function POST(req: Request) {
  try {
    await dbConnect();

    const body = await req.json();
    const { studentId, examName, examYear, subjects } = body;

    if (!studentId || !examName || !examYear) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!Array.isArray(subjects) || subjects.length === 0) {
      return NextResponse.json(
        { success: false, error: "At least one subject required" },
        { status: 400 }
      );
    }

    const student = await Student.findOne({
      studentId: String(studentId).trim(),
    }).lean();

    if (!student) {
      return NextResponse.json(
        { success: false, error: "Student not found" },
        { status: 404 }
      );
    }

    const existing = await Result.findOne({
      studentId: String(studentId).trim(),
      examName: String(examName).trim(),
      examYear: String(examYear).trim(),
    }).lean();

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "এই exam-এর result already exists",
        },
        { status: 409 }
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

    const result = await Result.create({
      studentId: student.studentId,
      studentNameEn: student.studentNameEn,
      studentNameBn: student.studentNameBn,
      fatherName: student.fatherName,
      motherName: student.motherName,
      studentPhoto: student.studentPhoto,

      examName: String(examName).trim(),
      examYear: String(examYear).trim(),
      admissionClass: student.admissionClass,
      section: student.section,
      rollNo: student.rollNo,

      subjects: processedSubjects,

      totalMarks,
      obtainedTotal,
      percentage: Number(percentage.toFixed(2)),
      grade: finalGrade,
      status,

      publishedAt: new Date(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Result added successfully",
        data: result,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST result error:", error);

    if (error?.code === 11000) {
      return NextResponse.json(
        { success: false, error: "Duplicate result" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed",
      },
      { status: 500 }
    );
  }
}