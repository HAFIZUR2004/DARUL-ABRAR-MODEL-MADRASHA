import { dbConnect } from "@/lib/mongodb";
import Admission from "@/models/Admission";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

/* =========================================================
   DELETE
========================================================= */

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid student ID",
        },
        { status: 400 }
      );
    }

    const deleted = await Admission.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        {
          success: false,
          error: "Student খুঁজে পাওয়া যায়নি",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Student সফলভাবে ডিলিট করা হয়েছে",
    });
  } catch (error) {
    console.error("Admission DELETE Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "ডিলিট করতে সমস্যা হয়েছে",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   PATCH
========================================================= */

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid student ID",
        },
        { status: 400 }
      );
    }

    const body = await req.json();

    console.log("=================================");
    console.log("STUDENT UPDATE REQUEST");
    console.log("Mongo ID:", id);
    console.log("Student ID received:", body.studentId);
    console.log("Full body:", body);
    console.log("=================================");

    /* -----------------------------------------
       Find existing student
    ----------------------------------------- */

    const existingStudent = await Admission.findById(id);

    if (!existingStudent) {
      return NextResponse.json(
        {
          success: false,
          error: "Student খুঁজে পাওয়া যায়নি",
        },
        { status: 404 }
      );
    }

    /* -----------------------------------------
       Allowed fields
    ----------------------------------------- */

    const allowedFields = [
      "studentId",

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
      "previousSchool",

      "presentAddress",
      "permanentAddress",

      "studentPhoto",

      "admissionId",

      "paymentStatus",
      "status",

      "adminNote",
    ];

    const updateData: Record<string, unknown> = {};
    const unsetData: Record<string, number> = {};

    /* -----------------------------------------
       Build update data
    ----------------------------------------- */

    for (const field of allowedFields) {
      if (!(field in body)) continue;

      const value = body[field];

      /* Student ID */
      if (field === "studentId") {
        const studentId =
          typeof value === "string"
            ? value.trim()
            : "";

        if (studentId) {
          updateData.studentId = studentId;
        } else {
          unsetData.studentId = 1;
        }

        continue;
      }

      /* Admission ID */
      if (field === "admissionId") {
        const admissionId =
          typeof value === "string"
            ? value.trim()
            : "";

        if (admissionId) {
          updateData.admissionId = admissionId;
        } else {
          unsetData.admissionId = 1;
        }

        continue;
      }

      updateData[field] = value;
    }

    /* -----------------------------------------
       Nothing to update
    ----------------------------------------- */

    if (
      Object.keys(updateData).length === 0 &&
      Object.keys(unsetData).length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "কোনো update data পাওয়া যায়নি",
        },
        { status: 400 }
      );
    }

    /* -----------------------------------------
       MongoDB Update Operation
    ----------------------------------------- */

    const updateOperation: Record<string, unknown> = {};

    if (Object.keys(updateData).length > 0) {
      updateOperation.$set = updateData;
    }

    if (Object.keys(unsetData).length > 0) {
      updateOperation.$unset = unsetData;
    }

    console.log("UPDATE OPERATION:", updateOperation);

    /* -----------------------------------------
       Update
    ----------------------------------------- */

    const updated = await Admission.findByIdAndUpdate(
      id,
      updateOperation,
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        {
          success: false,
          error: "Student update করা সম্ভব হয়নি",
        },
        { status: 404 }
      );
    }

    console.log("UPDATED STUDENT ID:", updated.studentId);

    return NextResponse.json(
      {
        success: true,
        message: "Student information সফলভাবে update হয়েছে",
        data: updated,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Admission PATCH Error:", error);

    /* -----------------------------------------
       Duplicate Key
    ----------------------------------------- */

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      const duplicateError = error as {
        keyValue?: Record<string, unknown>;
      };

      const duplicateField = Object.keys(
        duplicateError.keyValue || {}
      )[0];

      if (duplicateField === "studentId") {
        return NextResponse.json(
          {
            success: false,
            error:
              "এই Student ID ইতিমধ্যে অন্য একজন student-এর জন্য ব্যবহার করা হয়েছে।",
          },
          { status: 409 }
        );
      }

      if (duplicateField === "admissionId") {
        return NextResponse.json(
          {
            success: false,
            error:
              "এই Admission ID ইতিমধ্যে ব্যবহার করা হয়েছে।",
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error: "Duplicate value পাওয়া গেছে।",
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
            : "আপডেট করতে সমস্যা হয়েছে",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   GET SINGLE STUDENT
========================================================= */

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid student ID",
        },
        { status: 400 }
      );
    }

    const admission = await Admission.findById(id).lean();

    if (!admission) {
      return NextResponse.json(
        {
          success: false,
          error: "Student খুঁজে পাওয়া যায়নি",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: admission,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Admission GET Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Fetch করতে সমস্যা হয়েছে",
      },
      { status: 500 }
    );
  }
}