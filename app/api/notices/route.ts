import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Notice from "@/models/Notice";

/* =========================================================
   GET ALL NOTICES
========================================================= */

export async function GET() {
  try {
    await dbConnect();

    const notices = await Notice.find()
      .sort({ date: -1, createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: notices,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET NOTICES ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch notices",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   CREATE NOTICE
========================================================= */

export async function POST(req: Request) {
  try {
    await dbConnect();

    const body = await req.json();

    const {
      title,
      date,
      category,
    } = body;

    if (!title?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Notice title is required",
        },
        { status: 400 }
      );
    }

    if (!date) {
      return NextResponse.json(
        {
          success: false,
          message: "Notice date is required",
        },
        { status: 400 }
      );
    }

    const notice = await Notice.create({
      title: title.trim(),
      date: new Date(date),
      category:
        category?.trim() || "General",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Notice created successfully",
        data: notice,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE NOTICE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create notice",
      },
      { status: 500 }
    );
  }
}