import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/mongodb";
import Student from "@/models/Student";
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid student ID" },
        { status: 400 }
      );
    }

    const body = await req.json();

    // Client থেকে পাঠানো ID পরিবর্তনের চেষ্টা গ্রহণ করা হবে না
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
          { success: false, error: "Invalid student shift" },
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
        { success: false, error: "Invalid student status" },
        { status: 400 }
      );
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    if (!updatedStudent) {
      return NextResponse.json(
        { success: false, error: "Student পাওয়া যায়নি" },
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
      { success: false, error: "Student update করা যায়নি" },
      { status: 500 }
    );
  }
}