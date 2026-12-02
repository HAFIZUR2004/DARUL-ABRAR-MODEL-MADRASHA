import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Payment from "@/models/Payment";
import mongoose from "mongoose";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid payment ID" },
        { status: 400 }
      );
    }

    const deleted = await Payment.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Payment record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Payment deleted",
    });
  } catch (error) {
    console.error("Payment DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Payment delete failed" },
      { status: 500 }
    );
  }
}