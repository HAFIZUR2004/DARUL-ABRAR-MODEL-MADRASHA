import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/mongodb";
import Subject from "@/models/Subject";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid subject ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const update: Record<string, unknown> = {};

    if (body.subjectName !== undefined) {
      const subjectName = String(body.subjectName).trim();

      if (!subjectName) {
        return NextResponse.json(
          { success: false, error: "Subject name required" },
          { status: 400 }
        );
      }

      update.subjectName = subjectName;
    }

    if (body.subjectNameBn !== undefined) {
      update.subjectNameBn = String(body.subjectNameBn).trim();
    }

    if (body.admissionClass !== undefined) {
      update.admissionClass = String(body.admissionClass).trim();
    }

    if (body.department !== undefined) {
      update.department = String(body.department).trim();
    }

    if (body.isActive !== undefined) {
      update.isActive = Boolean(body.isActive);
    }

    const subject = await Subject.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });

    if (!subject) {
      return NextResponse.json(
        { success: false, error: "Subject পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: subject });
  } catch (error) {
    console.error("PATCH subject error:", error);

    return NextResponse.json(
      { success: false, error: "Subject update করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid subject ID" },
        { status: 400 }
      );
    }

    const subject = await Subject.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!subject) {
      return NextResponse.json(
        { success: false, error: "Subject পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Subject inactive করা হয়েছে",
    });
  } catch (error) {
    console.error("DELETE subject error:", error);

    return NextResponse.json(
      { success: false, error: "Subject delete করা যায়নি" },
      { status: 500 }
    );
  }
}