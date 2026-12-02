import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Exam from "@/models/Exam";

function isValidDate(value: unknown) {
  if (!value) return false;

  const date = new Date(String(value));

  return !Number.isNaN(date.getTime());
}

function cleanRoutine(routine: unknown[]) {
  return routine.map((item: any) => ({
    admissionClass: String(item?.admissionClass || "").trim(),

    subject: String(item?.subject || "").trim(),

    subjectBn: String(item?.subjectBn || "").trim(),

    examDate: new Date(item?.examDate),

    startTime: String(item?.startTime || "").trim(),

    endTime: String(item?.endTime || "").trim(),

    room: String(item?.room || "").trim(),

    note: String(item?.note || "").trim(),
  }));
}

/* =========================
   GET ALL EXAMS
========================= */

export async function GET() {
  try {
    await dbConnect();

    const exams = await Exam.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        exams,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/exams error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch examinations.",
      },
      { status: 500 }
    );
  }
}

/* =========================
   CREATE EXAM
========================= */

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();

    const examName = String(body?.examName || "").trim();
    const examNameBn = String(body?.examNameBn || "").trim();
    const session = String(body?.session || "").trim();

    if (!examName) {
      return NextResponse.json(
        {
          success: false,
          message: "Exam name is required.",
        },
        { status: 400 }
      );
    }

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Session is required.",
        },
        { status: 400 }
      );
    }

    const rawRoutine = Array.isArray(body?.routine)
      ? body.routine
      : [];

    const routine = cleanRoutine(rawRoutine);

    /* =========================
       VALIDATE ROUTINE
    ========================= */

    for (let i = 0; i < routine.length; i++) {
      const item = routine[i];

      if (!item.admissionClass) {
        return NextResponse.json(
          {
            success: false,
            message: `Routine item ${i + 1}: Class is required.`,
          },
          { status: 400 }
        );
      }

      if (!item.subject) {
        return NextResponse.json(
          {
            success: false,
            message: `Routine item ${i + 1}: Subject is required.`,
          },
          { status: 400 }
        );
      }

      if (!isValidDate(item.examDate)) {
        return NextResponse.json(
          {
            success: false,
            message: `Routine item ${i + 1}: Valid exam date is required.`,
          },
          { status: 400 }
        );
      }

      if (!item.startTime) {
        return NextResponse.json(
          {
            success: false,
            message: `Routine item ${i + 1}: Start time is required.`,
          },
          { status: 400 }
        );
      }

      if (!item.endTime) {
        return NextResponse.json(
          {
            success: false,
            message: `Routine item ${i + 1}: End time is required.`,
          },
          { status: 400 }
        );
      }
    }

    const exam = await Exam.create({
      examName,

      examNameBn,

      session,

      startDate: isValidDate(body?.startDate)
        ? new Date(body.startDate)
        : undefined,

      endDate: isValidDate(body?.endDate)
        ? new Date(body.endDate)
        : undefined,

      status:
        body?.status === "inactive"
          ? "inactive"
          : "active",

      instructions: Array.isArray(body?.instructions)
        ? body.instructions
            .map((item: unknown) => String(item).trim())
            .filter(Boolean)
        : [],

      routine,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Examination created successfully.",
        exam,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/exams error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create examination.",
      },
      { status: 500 }
    );
  }
}