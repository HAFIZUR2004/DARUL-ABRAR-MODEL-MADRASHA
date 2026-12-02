import { NextResponse } from "next/server";

import { dbConnect } from "@/lib/mongodb";
import LeaveRequest from "@/models/LeaveRequest";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

/* =========================================================
   PATCH STATUS
========================================================= */

export async function PATCH(
  req: Request,
  { params }: RouteContext
) {
  try {
    await dbConnect();

    const { id } = await params;

    const body = await req.json();

    const { status, adminNote } = body;

    if (
      !["pending", "approved", "rejected"].includes(
        status
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid status",
        },
        { status: 400 }
      );
    }

    const leave =
      await LeaveRequest.findByIdAndUpdate(
        id,
        {
          status,
          ...(adminNote !== undefined
            ? {
                adminNote:
                  String(adminNote).trim(),
              }
            : {}),
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!leave) {
      return NextResponse.json(
        {
          success: false,
          error:
            "ছুটির আবেদন পাওয়া যায়নি।",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "ছুটির আবেদনের স্ট্যাটাস আপডেট হয়েছে।",
      data: leave,
    });
  } catch (error: any) {
    console.error(
      "Admin Leave PATCH Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error?.message ||
          "স্ট্যাটাস আপডেট করা যায়নি।",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   DELETE
========================================================= */

export async function DELETE(
  _req: Request,
  { params }: RouteContext
) {
  try {
    await dbConnect();

    const { id } = await params;

    const deleted =
      await LeaveRequest.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        {
          success: false,
          error:
            "ছুটির আবেদন পাওয়া যায়নি।",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "ছুটির আবেদন ডিলিট হয়েছে।",
    });
  } catch (error) {
    console.error(
      "Admin Leave DELETE Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "আবেদন ডিলিট করা যায়নি।",
      },
      { status: 500 }
    );
  }
}