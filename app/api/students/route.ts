
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Student from "@/models/Student";
import Counter from "@/models/Counter";

export const runtime = "nodejs";

/* =========================================================
   GET ALL STUDENTS
========================================================= */

export async function GET() {
  try {
    await dbConnect();

    const students = await Student.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: students,
    });
  } catch (error) {
    console.error("GET students error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Students fetch করা যায়নি",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   GENERATE NEXT STUDENT + DEVICE ID
   STU-001 => Device UID 1
   STU-002 => Device UID 2
========================================================= */

async function generateNextStudentSequence(): Promise<number> {
  // Existing Student ID থেকে সর্বোচ্চ serial বের করা
  const latest = await Student.aggregate([
    {
      $match: {
        studentId: {
          $regex: /^STU-\d+$/,
        },
      },
    },
    {
      $project: {
        number: {
          $convert: {
            input: {
              $arrayElemAt: [
                { $split: ["$studentId", "-"] },
                1,
              ],
            },
            to: "int",
            onError: 0,
            onNull: 0,
          },
        },
      },
    },
    {
      $group: {
        _id: null,
        maxNumber: {
          $max: "$number",
        },
      },
    },
  ]);

  const latestNumber = latest[0]?.maxNumber ?? 0;

  // Counter-কে existing Student ID-এর সঙ্গে sync করা
  const counter = await Counter.findOneAndUpdate(
    { _id: "student" },
    {
      $max: {
        seq: latestNumber,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  if (!counter) {
    throw new Error("Student counter initialization failed");
  }

  // Atomic increment
  const updatedCounter = await Counter.findOneAndUpdate(
    { _id: "student" },
    {
      $inc: {
        seq: 1,
      },
    },
    {
      new: true,
    }
  );

  if (!updatedCounter) {
    throw new Error("Student ID generation failed");
  }

  return updatedCounter.seq;
}

/* =========================================================
   POST - ADD NEW STUDENT
========================================================= */

export async function POST(req: Request) {
  try {
    await dbConnect();

    const body = await req.json();

    /* ---------- Required fields ---------- */

    const requiredFields = [
      "studentNameEn",
      "studentNameBn",
      "email",
      "dob",
      "gender",
      "fatherName",
      "motherName",
      "guardianPhone",
      "admissionClass",
      "department",
      "shift",
      "presentAddress",
      "permanentAddress",
    ];

    for (const field of requiredFields) {
      if (
        !body[field] ||
        String(body[field]).trim() === ""
      ) {
        return NextResponse.json(
          {
            success: false,
            error: `${field} is required`,
          },
          { status: 400 }
        );
      }
    }

    /* ---------- Validate shift ---------- */

    const allowedShifts = ["1st Shift", "2nd Shift"];
    const shift = String(body.shift).trim();

    if (!allowedShifts.includes(shift)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid shift. Allowed: 1st Shift, 2nd Shift",
        },
        { status: 400 }
      );
    }

    /* ---------- Normalize email ---------- */

    const email = String(body.email).trim().toLowerCase();

    /* ---------- Duplicate email check ---------- */

    const existingEmail = await Student.findOne({ email }).lean();

    if (existingEmail) {
      return NextResponse.json(
        {
          success: false,
          error: "এই email দিয়ে already একজন student আছে",
        },
        { status: 409 }
      );
    }

    /* ---------- Admission ID ---------- */

    const admissionId = body.admissionId
      ? String(body.admissionId).trim()
      : undefined;

    if (admissionId) {
      const existingAdmission = await Student.findOne({
        admissionId,
      }).lean();

      if (existingAdmission) {
        return NextResponse.json(
          {
            success: false,
            error: "এই Admission ID দিয়ে already একজন student আছে",
          },
          { status: 409 }
        );
      }
    }

    /* ---------- Generate IDs ---------- */

    const sequence = await generateNextStudentSequence();

    const studentId = `STU-${String(sequence).padStart(3, "0")}`;

    // ZKTeco device-এর জন্য numeric UID
    const deviceUid = String(sequence);

    /* ---------- Create Student ---------- */

    const student = await Student.create({
      studentId,
      deviceUid,
      admissionId,

      studentNameEn: String(body.studentNameEn).trim(),
      studentNameBn: String(body.studentNameBn).trim(),

      email,
      dob: String(body.dob).trim(),
      gender: String(body.gender).trim(),

      bloodGroup: body.bloodGroup
        ? String(body.bloodGroup).trim()
        : undefined,

      birthRegNo: body.birthRegNo
        ? String(body.birthRegNo).trim()
        : undefined,

      fatherName: String(body.fatherName).trim(),
      motherName: String(body.motherName).trim(),
      guardianPhone: String(body.guardianPhone).trim(),

      admissionClass: String(body.admissionClass).trim(),
      department: String(body.department).trim(),
      shift,

      previousSchool: body.previousSchool
        ? String(body.previousSchool).trim()
        : undefined,

      presentAddress: String(body.presentAddress).trim(),
      permanentAddress: String(body.permanentAddress).trim(),

      studentPhoto: body.studentPhoto
        ? String(body.studentPhoto).trim()
        : undefined,

      rollNo: body.rollNo
        ? String(body.rollNo).trim()
        : undefined,

      section: body.section
        ? String(body.section).trim()
        : undefined,

      status: body.status === "inactive" ? "inactive" : "active",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Student successfully added",
        data: student,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST student error:", error);

    if (error?.code === 11000) {
      const duplicateField = Object.keys(
        error.keyPattern || {}
      )[0];

      return NextResponse.json(
        {
          success: false,
          error: `${duplicateField || "Student"} already exists`,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Student add করা যায়নি",
      },
      { status: 500 }
    );
  }
}
