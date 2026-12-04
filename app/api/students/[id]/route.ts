
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/mongodb";
import Student from "@/models/Student";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/* =========================================================
   GET STUDENT BY STUDENT ID
   Example: /api/students/STU-001
========================================================= */

export async function GET(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    await dbConnect();

    const { id } = await params;

    const student = await Student.findOne({
      studentId: id.trim(),
    }).lean();

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          error: "Student not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: student,
    });
  } catch (error) {
    console.error("GET student error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Student fetch করা যায়নি",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   PATCH - UPDATE STUDENT BY MONGODB OBJECT ID
========================================================= */

export async function PATCH(
  req: Request,
  { params }: RouteContext
) {
  try {
    await dbConnect();

    const { id } = await params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid student ID",
        },
        { status: 400 }
      );
    }

    const body = await req.json();

    // Prevent changing protected IDs
    delete body.studentId;
    delete body.deviceUid;

    const allowedFields = [
      "studentNameEn",
      "studentNameBn",
      "email",
      "dob",
      "gender",
      "bloodGroup",
      "birthRegNo",
      "fatherName",
      "motherName",
      "guardianPhone",
      "admissionClass",
      "department",
      "shift",
      "previousSchool",
      "presentAddress",
      "permanentAddress",
      "studentPhoto",
      "rollNo",
      "section",
      "status",
    ];

    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    // Required fields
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
      "presentAddress",
      "permanentAddress",
    ];

    for (const field of requiredFields) {
      if (
        updateData[field] === undefined ||
        String(updateData[field]).trim() === ""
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

    // Normalize email
    if (typeof updateData.email === "string") {
      updateData.email = updateData.email.trim().toLowerCase();
    }

    // Validate shift
    if (updateData.shift !== undefined) {
      const allowedShifts = ["1st Shift", "2nd Shift"];

      if (!allowedShifts.includes(String(updateData.shift))) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid student shift",
          },
          { status: 400 }
        );
      }
    }

    // Validate status
    if (
      updateData.status !== undefined &&
      updateData.status !== "active" &&
      updateData.status !== "inactive"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid student status",
        },
        { status: 400 }
      );
    }

    // Update student
    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    if (!updatedStudent) {
      return NextResponse.json(
        {
          success: false,
          error: "Student পাওয়া যায়নি",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedStudent,
      message: "Student successfully updated",
    });
  } catch (error: any) {
    console.error("Student PATCH Error:", error);

    if (error?.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          error: "Duplicate data পাওয়া গেছে",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Student update করা যায়নি",
      },
      { status: 500 }
    );
  }
}
