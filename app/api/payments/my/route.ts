import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/mongodb";
import Payment from "@/models/Payment";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await dbConnect();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    console.log("========== STUDENT FINANCE ==========");
    console.log("Current user:", user);

    const db = mongoose.connection.db;
    if (!db) throw new Error("MongoDB database connection is not available");

    const studentsCollection = db.collection("students");

    let student: any = null;
    let studentId = "";

    // ✅ FIX 1: Check 'userId' OR 'studentId' from Token
    // আপনার টোকেনে studentId নেই, userId-তে 'STU-2026-005' আছে
    const tokenUserId = (user as any).studentId || (user as any).userId;

    if (tokenUserId) {
      studentId = String(tokenUserId).trim();
      console.log("Trying studentId from token:", studentId);

      student = await studentsCollection.findOne({ studentId });
    }

    // ✅ FIX 2: userId যদি MongoDB ObjectId হয়
    if (!student && (user as any).userId && mongoose.Types.ObjectId.isValid((user as any).userId)) {
      console.log("Trying students _id:", (user as any).userId);
      student = await studentsCollection.findOne({
        _id: new mongoose.Types.ObjectId((user as any).userId),
      });
      if (student?.studentId) studentId = String(student.studentId).trim();
    }

    // ✅ FIX 3: Email fallback
    if (!student && user.email) {
      console.log("Trying student email:", user.email);
      student = await studentsCollection.findOne({ email: String(user.email).trim() });
      if (student?.studentId) studentId = String(student.studentId).trim();
    }

    // 🚨 Still not found
    if (!student || !studentId) {
      console.log("Student not found in students collection");
      return NextResponse.json(
        {
          success: false,
          message: "আপনার student account-এর সাথে কোনো student record পাওয়া যায়নি",
        },
        { status: 404 }
      );
    }

    console.log("Student found:", student.studentId);

    const payments = await Payment.find({ studentId })
      .sort({ year: -1, paidDate: -1, createdAt: -1 })
      .lean();

    const totalPaid = payments.reduce((total: number, payment: any) => {
      return total + Number(payment.totalAmount || 0);
    }, 0);

    const studentData = {
      _id: String(student._id),
      studentId: student.studentId || "",
      studentNameEn: student.studentNameEn || "",
      studentNameBn: student.studentNameBn || "",
      studentPhoto: student.studentPhoto || "",
      admissionClass: student.admissionClass || "",
      department: student.department || "",
      rollNo: student.rollNo || "",
      section: student.section || "",
    };

    const summary = {
      totalPaid,
      totalRecords: payments.length,
      studentId,
    };

    return NextResponse.json({
      success: true,
      student: studentData,
      data: JSON.parse(JSON.stringify(payments)),
      summary,
    });
  } catch (error) {
    console.error("GET /api/payments/my ERROR:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Payment history load failed",
      },
      { status: 500 }
    );
  }
}