import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Notice from "@/models/Notice";
import mongoose from "mongoose";

/* =========================================================
   GET SINGLE NOTICE
========================================================= */

export async function GET(
  req: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid notice ID",
        },
        { status: 400 }
      );
    }

    const notice =
      await Notice.findById(id);

    if (!notice) {
      return NextResponse.json(
        {
          success: false,
          message: "Notice not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: notice,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "GET SINGLE NOTICE ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch notice",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   UPDATE NOTICE
========================================================= */

export async function PATCH(
  req: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid notice ID",
        },
        { status: 400 }
      );
    }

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

    const notice =
      await Notice.findByIdAndUpdate(
        id,
        {
          title: title.trim(),
          date: new Date(date),
          category:
            category?.trim() ||
            "General",
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!notice) {
      return NextResponse.json(
        {
          success: false,
          message: "Notice not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Notice updated successfully",
        data: notice,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "UPDATE NOTICE ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update notice",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   DELETE NOTICE
========================================================= */

export async function DELETE(
  req: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid notice ID",
        },
        { status: 400 }
      );
    }

    const notice =
      await Notice.findByIdAndDelete(id);

    if (!notice) {
      return NextResponse.json(
        {
          success: false,
          message: "Notice not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Notice deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "DELETE NOTICE ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete notice",
      },
      { status: 500 }
    );
  }
}