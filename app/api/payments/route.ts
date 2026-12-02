import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/mongodb";
import Payment from "@/models/Payment";

export const dynamic = "force-dynamic";

const validMonths = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const validMethods = [
  "Cash",
  "bKash",
  "Nagad",
  "Bank",
  "Other",
];

/* =========================================================
   GET PAYMENTS
========================================================= */

export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);

    const studentId = (
      searchParams.get("studentId") || ""
    ).trim();

    const search = (
      searchParams.get("search") || ""
    ).trim();

    const filter: Record<string, unknown> = {};

    if (studentId) {
      filter.studentId = studentId;
    } else if (search) {
      const escaped = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escaped, "i");

      filter.$or = [
        {
          studentId: regex,
        },
        {
          studentName: regex,
        },
        {
          receiptNo: regex,
        },
        {
          month: regex,
        },
      ];
    }

    const payments = await Payment.find(filter)
      .sort({
        year: -1,
        paidDate: -1,
        createdAt: -1,
      })
      .limit(500)
      .lean();

    return NextResponse.json({
      success: true,
      data: JSON.parse(
        JSON.stringify(payments)
      ),
    });
  } catch (error) {
    console.error(
      "GET /api/payments ERROR:",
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

/* =========================================================
   CREATE PAYMENT
========================================================= */

export async function POST(request: Request) {
  try {
    await dbConnect();

    const body = await request.json();

    console.log(
      "========== PAYMENT REQUEST =========="
    );

    console.log(body);

    /* -----------------------------------------------------
       STUDENT ID
    ----------------------------------------------------- */

    const studentId = String(
      body.studentId || ""
    ).trim();

    if (!studentId) {
      return NextResponse.json(
        {
          success: false,
          message: "Student ID required",
        },
        { status: 400 }
      );
    }

    /* -----------------------------------------------------
       MONTH
    ----------------------------------------------------- */

    const month = String(
      body.month || ""
    ).trim();

    if (!validMonths.includes(month)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid payment month",
        },
        { status: 400 }
      );
    }

    /* -----------------------------------------------------
       YEAR
    ----------------------------------------------------- */

    const year = Number(body.year);

    if (
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 2200
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid year",
        },
        { status: 400 }
      );
    }

    /* -----------------------------------------------------
       FEES
    ----------------------------------------------------- */

    const tuitionFee = Number(
      body.tuitionFee ?? 0
    );

    const examFee = Number(
      body.examFee ?? 0
    );

    const otherFee = Number(
      body.otherFee ?? 0
    );

    if (
      !Number.isFinite(tuitionFee) ||
      tuitionFee < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid tuition fee",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(examFee) ||
      examFee < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid exam fee",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(otherFee) ||
      otherFee < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid other fee",
        },
        { status: 400 }
      );
    }

    const totalAmount =
      tuitionFee +
      examFee +
      otherFee;

    if (totalAmount <= 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Total amount অবশ্যই ০-এর বেশি হতে হবে",
        },
        { status: 400 }
      );
    }

    /* -----------------------------------------------------
       PAYMENT METHOD
    ----------------------------------------------------- */

    const paymentMethod = String(
      body.paymentMethod || "Cash"
    ).trim();

    if (!validMethods.includes(paymentMethod)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid payment method",
        },
        { status: 400 }
      );
    }

    /* =====================================================
       IMPORTANT
       
       STUDENT FROM `students` COLLECTION
       NOT `admissions`
    ===================================================== */

    const db = mongoose.connection.db;

    if (!db) {
      throw new Error(
        "MongoDB database connection is not available"
      );
    }

    const studentsCollection =
      db.collection("students");

    console.log(
      "Searching students collection:",
      studentId
    );

    let student =
      await studentsCollection.findOne({
        studentId: studentId,
      });

    /* -----------------------------------------------------
       Case insensitive fallback
    ----------------------------------------------------- */

    if (!student) {
      const escapedStudentId =
        studentId.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        );

      student =
        await studentsCollection.findOne({
          studentId: {
            $regex: `^${escapedStudentId}$`,
            $options: "i",
          },
        });
    }

    /* -----------------------------------------------------
       STUDENT NOT FOUND
    ----------------------------------------------------- */

    if (!student) {
      console.log(
        "STUDENT NOT FOUND IN students COLLECTION:",
        studentId
      );

      return NextResponse.json(
        {
          success: false,
          message:
            `Student ID "${studentId}" students collection-এ পাওয়া যায়নি`,
        },
        { status: 404 }
      );
    }

    console.log(
      "STUDENT FOUND:",
      student.studentId
    );

    /* -----------------------------------------------------
       PAYMENT DATE
    ----------------------------------------------------- */

    let paidDate = new Date();

    if (body.paidDate) {
      const parsedDate = new Date(
        body.paidDate
      );

      if (
        Number.isNaN(
          parsedDate.getTime()
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid payment date",
          },
          { status: 400 }
        );
      }

      paidDate = parsedDate;
    }

    /* -----------------------------------------------------
       TRANSACTION + NOTE
    ----------------------------------------------------- */

    const transactionId = String(
      body.transactionId || ""
    ).trim();

    const note = String(
      body.note || ""
    ).trim();

    /* -----------------------------------------------------
       RECEIPT NUMBER
    ----------------------------------------------------- */

    const receiptNo =
      `RCPT-${Date.now()}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

    /* =====================================================
       CREATE PAYMENT
    ===================================================== */

    const payment = await Payment.create({
      studentId:
        student.studentId,

      studentName:
        student.studentNameEn || "",

      studentNameBn:
        student.studentNameBn || "",

      studentPhoto:
        student.studentPhoto || "",

      admissionClass:
        student.admissionClass || "",

      rollNo:
        student.rollNo || "",

      section:
        student.section || "",

      month,

      year,

      tuitionFee,

      examFee,

      otherFee,

      totalAmount,

      paidDate,

      paymentMethod,

      transactionId,

      receiptNo,

      note,
    });

    console.log(
      "========== PAYMENT SAVED =========="
    );

    console.log(
      "Payment:",
      payment._id
    );

    console.log(
      "Student:",
      payment.studentId
    );

    console.log(
      "Receipt:",
      payment.receiptNo
    );

    console.log(
      "Total:",
      payment.totalAmount
    );

    return NextResponse.json(
      {
        success: true,
        message:
          "Payment saved successfully",
        data: JSON.parse(
          JSON.stringify(payment)
        ),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "POST /api/payments ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Payment save failed",
      },
      { status: 500 }
    );
  }
}