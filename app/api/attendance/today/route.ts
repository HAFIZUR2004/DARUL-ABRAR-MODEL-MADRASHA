
import { NextRequest, NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import Student from '@/models/Student';
import { Attendance } from '@/models/Attendance';

export const dynamic = 'force-dynamic';

const TIME_ZONE_OFFSET = 6 * 60 * 60 * 1000;
const MIN_LEAVE_GAP_MS = 2 * 60 * 60 * 1000;

function getDhakaDateString() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function getDateRange(dateString: string) {
  const [year, month, day] = dateString.split('-').map(Number);

  // Bangladesh midnight = previous day 18:00 UTC
  const utcStart = new Date(
    Date.UTC(year, month - 1, day) - TIME_ZONE_OFFSET
  );

  const utcEnd = new Date(
    utcStart.getTime() + 24 * 60 * 60 * 1000 - 1
  );

  return { utcStart, utcEnd };
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const requestedDate = req.nextUrl.searchParams.get('date');
    const selectedDate = requestedDate || getDhakaDateString();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      return NextResponse.json(
        { success: false, message: 'Invalid date format' },
        { status: 400 }
      );
    }

    const parsedDate = new Date(`${selectedDate}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== selectedDate
    ) {
      return NextResponse.json(
        { success: false, message: 'Invalid date' },
        { status: 400 }
      );
    }

    const { utcStart, utcEnd } = getDateRange(selectedDate);

    const [total, attendanceRecords] = await Promise.all([
      Student.countDocuments({ status: 'active' }),

      Attendance.find({
        punchTime: {
          $gte: utcStart,
          $lte: utcEnd,
        },
      })
        .populate(
          'student',
          'studentId studentNameBn studentNameEn deviceUid department rollNo guardianPhone'
        )
        .sort({ punchTime: 1 })
        .lean(),
    ]);

    /*
      একজন শিক্ষার্থীর জন্য:
      1. প্রথম পাঞ্চ = Entry
      2. প্রথম পাঞ্চের কমপক্ষে ২ ঘণ্টা পরের পাঞ্চ = Leave
      3. সর্বোচ্চ ২টি রেকর্ড
      4. পরের সব পাঞ্চ বাদ
    */

    type PopulatedStudent = {
      _id: unknown;
      studentId?: string;
      studentNameBn?: string;
      studentNameEn?: string;
      deviceUid?: string;
      department?: string;
      rollNo?: string | number;
      guardianPhone?: string;
    };

    type AttendanceRecord = {
      _id: unknown;
      student?: PopulatedStudent | null;
      deviceUid?: string;
      punchTime: Date | string;
      status?: string;
      verifyType?: string;
    };

    const grouped = new Map<string, AttendanceRecord[]>();

    for (const record of attendanceRecords as unknown as AttendanceRecord[]) {
      if (!record.student?._id) continue;

      const studentId = String(record.student._id);

      if (!grouped.has(studentId)) {
        grouped.set(studentId, []);
      }

      grouped.get(studentId)!.push(record);
    }

    const logs: {
      id: string;
      name: string;
      studentId: string;
      deviceUid: string;
      department: string;
      time: string;
      status: 'Present' | 'Late';
      eventType: 'Entry' | 'Leave';
      verifyType: string;
      sms: 'Pending';
    }[] = [];

    const presentStudentIds = new Set<string>();

    for (const [studentObjectId, records] of grouped.entries()) {
      if (!records.length) continue;

      const student = records[0].student;
      if (!student) continue;

      presentStudentIds.add(studentObjectId);

      // সব পাঞ্চ সময় অনুযায়ী সাজানো
      const sortedRecords = [...records].sort(
        (a, b) =>
          new Date(a.punchTime).getTime() -
          new Date(b.punchTime).getTime()
      );

      // প্রথম পাঞ্চ
      const firstPunch = sortedRecords[0];

      const firstPunchTime = new Date(firstPunch.punchTime).getTime();

      // প্রথম পাঞ্চের কমপক্ষে ২ ঘণ্টা পরের প্রথম পাঞ্চ খোঁজা
      const leavePunch = sortedRecords.find((record) => {
        const punchTime = new Date(record.punchTime).getTime();

        return punchTime >= firstPunchTime + MIN_LEAVE_GAP_MS;
      });

      const studentName =
        student.studentNameBn ||
        student.studentNameEn ||
        'অজানা শিক্ষার্থী';

      const commonData = {
        name: studentName,
        studentId: student.studentId || '',
        deviceUid: String(student.deviceUid || firstPunch.deviceUid || ''),
        department: student.department || 'N/A',
      };

      // Entry record
      logs.push({
        id: String(firstPunch._id),
        ...commonData,
        time: new Date(firstPunch.punchTime).toISOString(),
        status: firstPunch.status === 'Late' ? 'Late' : 'Present',
        eventType: 'Entry',
        verifyType: firstPunch.verifyType || 'Unknown',
        sms: 'Pending',
      });

      // Leave record (থাকলে)
      if (leavePunch) {
        logs.push({
          id: String(leavePunch._id),
          ...commonData,
          time: new Date(leavePunch.punchTime).toISOString(),
          status: 'Present',
          eventType: 'Leave',
          verifyType: leavePunch.verifyType || 'Unknown',
          sms: 'Pending',
        });
      }
    }

    // অনুপস্থিত শিক্ষার্থী
    const presentIds = Array.from(presentStudentIds);

    const absentStudents = await Student.find({
      _id: { $nin: presentIds },
      status: 'active',
    })
      .select(
        'studentId studentNameBn studentNameEn rollNo guardianPhone department'
      )
      .lean();

    return NextResponse.json({
      success: true,
      date: selectedDate,

      stats: {
        total,
        present: presentStudentIds.size,
        absent: Math.max(0, total - presentStudentIds.size),

        // SMS integration না থাকায় আপাতত 0
        smsSent: 0,
      },

      logs: logs.sort(
        (a, b) =>
          new Date(a.time).getTime() - new Date(b.time).getTime()
      ),

      absent: absentStudents.map((student: any) => ({
        id: String(student._id),
        name:
          student.studentNameBn ||
          student.studentNameEn ||
          'অজানা শিক্ষার্থী',
        roll: student.rollNo || '—',
        parentPhone: student.guardianPhone || null,
      })),
    });
  } catch (error) {
    console.error('Attendance API Error:', error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Attendance data load failed',
      },
      { status: 500 }
    );
  }
}
