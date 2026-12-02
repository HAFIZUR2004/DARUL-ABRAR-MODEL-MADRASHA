import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Subject from "@/models/Subject";

export const dynamic = "force-dynamic";


export async function GET() {
  try {
    await dbConnect();

    const subjects = await Subject.find({})
      .sort({ subjectName: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: subjects,
    });
  } catch (error) {
    console.error("Get subjects error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Subject load করা যায়নি",
      },
      { status: 500 }
    );
  }
}


export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();

    const subjectName = String(body.subjectName || "").trim();
    const subjectNameBn = String(body.subjectNameBn || "").trim();
    const admissionClass = String(body.admissionClass || "").trim();
    const department = String(body.department || "").trim();

    if (!subjectName || !admissionClass) {
      return NextResponse.json(
        {
          success: false,
          error: "Subject name এবং class দেওয়া বাধ্যতামূলক",
        },
        { status: 400 }
      );
    }

    // Same class + department এ duplicate subject আটকানো
    const existingSubjects = await Subject.find({
      admissionClass,
      department,
      isActive: true,
    }).select("subjectName");

    const duplicate = existingSubjects.some(
      (item) =>
        item.subjectName.trim().toLowerCase() ===
        subjectName.toLowerCase()
    );

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          error: "এই class ও department-এ subject আগে থেকেই আছে",
        },
        { status: 409 }
      );
    }

    const subject = await Subject.create({
      subjectName,
      subjectNameBn,
      admissionClass,
      department,
      isActive: true,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Subject সফলভাবে যোগ হয়েছে",
        data: subject,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST subject error:", error);

    return NextResponse.json(
      { success: false, error: "Subject save করা যায়নি" },
      { status: 500 }
    );
  }
}