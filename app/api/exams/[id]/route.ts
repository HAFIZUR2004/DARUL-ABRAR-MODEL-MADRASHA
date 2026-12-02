import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/mongodb";
import Exam from "@/models/Exam";

function isValidObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

function isValidDate(value: unknown) {
  if (!value) return false;

  const date = new Date(String(value));

  return !Number.isNaN(date.getTime());
}

function cleanRoutine(routine: unknown[]) {
  return routine.map((item: any) => ({
    ...(item?._id
      ? {
          _id: item._id,
        }
      : {}),

    admissionClass: String(
      item?.admissionClass || ""
    ).trim(),

    subject: String(
      item?.subject || ""
    ).trim(),

    subjectBn: String(
      item?.subjectBn || ""
    ).trim(),

    examDate: new Date(item?.examDate),

    startTime: String(
      item?.startTime || ""
    ).trim(),

    endTime: String(
      item?.endTime || ""
    ).trim(),

    room: String(
      item?.room || ""
    ).trim(),

    note: String(
      item?.note || ""
    ).trim(),
  }));
}

/* =========================
   GET SINGLE EXAM
========================= */

export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await dbConnect();

    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid examination ID.",
        },
        { status: 400 }
      );
    }

    const exam = await Exam.findById(id).lean();

    if (!exam) {
      return NextResponse.json(
        {
          success: false,
          message: "Examination not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        exam,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/exams/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch examination.",
      },
      { status: 500 }
    );
  }
}

/* =========================
   UPDATE EXAM
========================= */

export async function PATCH(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await dbConnect();

    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid examination ID.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    const examName = String(
      body?.examName || ""
    ).trim();

    const examNameBn = String(
      body?.examNameBn || ""
    ).trim();

    const session = String(
      body?.session || ""
    ).trim();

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

    const updatedExam = await Exam.findByIdAndUpdate(
      id,
      {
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

        instructions: Array.isArray(
          body?.instructions
        )
          ? body.instructions
              .map((item: unknown) =>
                String(item).trim()
              )
              .filter(Boolean)
          : [],

        routine,
      },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    if (!updatedExam) {
      return NextResponse.json(
        {
          success: false,
          message: "Examination not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Examination updated successfully.",
        exam: updatedExam,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "PATCH /api/exams/[id] error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update examination.",
      },
      { status: 500 }
    );
  }
}

/* =========================
   DELETE EXAM
========================= */

export async function DELETE(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await dbConnect();

    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid examination ID.",
        },
        { status: 400 }
      );
    }

    const deletedExam =
      await Exam.findByIdAndDelete(id);

    if (!deletedExam) {
      return NextResponse.json(
        {
          success: false,
          message: "Examination not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Examination deleted successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "DELETE /api/exams/[id] error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete examination.",
      },
      { status: 500 }
    );
  }
}