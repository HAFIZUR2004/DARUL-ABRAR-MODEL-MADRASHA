
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/mongodb";
import Student from "@/models/Student";
import { Attendance } from "@/models/Attendance";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const getBDDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
};

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 1. Find logged-in student
    const tokenUserId = String(
      (user as any).studentId ||
      (user as any).userId ||
      (user as any).id ||
      ""
    ).trim();

    let student: any = null;

    if (tokenUserId) {
      student = await Student.findOne({
        studentId: tokenUserId,
      }).lean();

      if (!student && mongoose.Types.ObjectId.isValid(tokenUserId)) {
        student = await Student.findById(tokenUserId).lean();
      }
    }

    if (!student && user.email) {
      student = await Student.findOne({
        email: String(user.email).trim(),
      }).lean();
    }

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          message: "Student record not found",
        },
        { status: 404 }
      );
    }

    // 2. Get student's deviceUid
    const deviceUid = String(student.deviceUid || "").trim();

    if (!deviceUid) {
      return NextResponse.json(
        {
          success: false,
          message: "Biometric Device UID is not assigned to this student",
        },
        { status: 404 }
      );
    }

    // 3. Filter attendance by BOTH student reference and deviceUid
    const records = await Attendance.find({
      student: student._id,
      deviceUid: deviceUid,
    })
      .sort({ punchTime: -1 })
      .lean();

    // 4. Group attendance by Bangladesh date
    const dailyMap = new Map<string, any>();

    for (const record of records) {
      const punchTime = new Date(record.punchTime);
      const date = getBDDate(punchTime);

      if (!dailyMap.has(date)) {
        dailyMap.set(date, {
          date,
          firstPunch: punchTime,
          lastPunch: punchTime,
          status: record.status || "Present",
          verifyTypes: new Set<string>(),
          punchDetails: [],
          punches: 0,
        });
      }

      const day = dailyMap.get(date);

      if (punchTime < day.firstPunch) {
        day.firstPunch = punchTime;
      }

      if (punchTime > day.lastPunch) {
        day.lastPunch = punchTime;
      }

      if (record.status === "Late") {
        day.status = "Late";
      }

      const verifyType = record.verifyType || "Unknown";

      day.verifyTypes.add(verifyType);

      day.punchDetails.push({
        time: punchTime,
        verifyType,
        status: record.status || "Present",
      });

      day.punches++;
    }

    const allDays = Array.from(dailyMap.values())
      .map((day) => ({
        ...day,
        verifyTypes: Array.from(day.verifyTypes),
        punchDetails: day.punchDetails.sort(
          (a: any, b: any) =>
            new Date(a.time).getTime() -
            new Date(b.time).getTime()
        ),
      }))
      .sort((a, b) => b.date.localeCompare(a.date));

    // 5. Year and month filtering
    const yearParam = req.nextUrl.searchParams.get("year");
    const monthParam = req.nextUrl.searchParams.get("month");

    const currentYear = new Date().getFullYear();
    const selectedYear = Number(yearParam) || currentYear;

    const yearlyDays = allDays.filter(
      (day) => day.date.startsWith(`${selectedYear}-`)
    );

    const presentDays = yearlyDays.filter(
      (day) => day.status === "Present"
    ).length;

    const lateDays = yearlyDays.filter(
      (day) => day.status === "Late"
    ).length;

    const month = Number(monthParam);

    const filteredDays = month >= 1 && month <= 12
      ? yearlyDays.filter(
          (day) => day.date.slice(5, 7) === String(month).padStart(2, "0")
        )
      : yearlyDays;

    // 6. Response
    return NextResponse.json({
      success: true,

      student: {
        studentId: student.studentId,
        studentNameEn: student.studentNameEn,
        studentNameBn: student.studentNameBn,
        studentPhoto: student.studentPhoto,
        admissionClass: student.admissionClass,
        department: student.department,
        rollNo: student.rollNo,
        section: student.section,
        deviceUid: deviceUid,
      },

      summary: {
        totalPunches: records.filter((r: any) =>
          getBDDate(new Date(r.punchTime)).startsWith(
            `${selectedYear}-`
          )
        ).length,
        totalDays: yearlyDays.length,
        presentDays,
        lateDays,
        absentDays: 0,
      },

      yearly: {
        year: selectedYear,
        presentDays,
        lateDays,
        absentDays: 0,
        workingDays: presentDays + lateDays,
        attendanceRate: 0,
      },

      monthlySummary: Array.from({ length: 12 }, (_, i) => {
        const monthNumber = i + 1;

        const days = yearlyDays.filter(
          (day) =>
            day.date.slice(5, 7) ===
            String(monthNumber).padStart(2, "0")
        );

        const present = days.filter(
          (day) => day.status === "Present"
        ).length;

        const late = days.filter(
          (day) => day.status === "Late"
        ).length;

        return {
          month: monthNumber,
          monthName: new Date(
            Date.UTC(selectedYear, i, 1)
          ).toLocaleString("en-US", {
            month: "long",
            timeZone: "UTC",
          }),
          presentDays: present,
          lateDays: late,
          absentDays: 0,
          workingDays: present + late,
          attendanceRate: 0,
        };
      }),

      data: filteredDays,

      calendar: filteredDays,
    });
  } catch (error) {
    console.error("MY ATTENDANCE API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Attendance load failed",
      },
      { status: 500 }
    );
  }
}
