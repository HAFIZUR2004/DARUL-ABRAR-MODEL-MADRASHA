import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Payment from "@/models/Payment";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  {
    params,
  }: {
    params: Promise<{
      studentId: string;
    }>;
  }
) {
  try {
    await dbConnect();

    const { studentId } = await params;

    const id = decodeURIComponent(
      studentId || ""
    ).trim();

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Student ID required",
        },
        { status: 400 }
      );
    }

    console.log(
      "Loading payments for:",
      id
    );

    const payments = await Payment.find({
      studentId: id,
    })
      .sort({
        year: -1,
        paidDate: -1,
        createdAt: -1,
      })
      .lean();

    return NextResponse.json({
      success: true,
      data: JSON.parse(
        JSON.stringify(payments)
      ),
    });
  } catch (error) {
    console.error(
      "Student payment history error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Payment history load failed",
      },
      { status: 500 }
    );
  }
}