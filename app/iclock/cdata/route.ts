
import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import Student from "@/models/Student";
import { Attendance } from "@/models/Attendance";

export const dynamic = "force-dynamic";

const response = (body: string) =>
  new NextResponse(body, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });

// Device handshake
export async function GET(req: NextRequest) {
  const sn = req.nextUrl.searchParams.get("SN") ?? "";
  const options = req.nextUrl.searchParams.get("options") ?? "";

  console.log("ADMS GET:", { sn, options });

  if (options.includes("all")) {
    const config = [
      `GET OPTION FROM: ${sn}`,
      "Stamp=9999",
      "ATTLOGStamp=9999",
      "OpStamp=9999",
      "ErrorDelay=30",
      "Delay=10",
      "TransTimes=00:00;14:05",
      "TransInterval=1",
      "TransFlag=1111000000",
      "Realtime=1",
      "Encrypt=0",
      "",
    ].join("\n");

    return response(config);
  }

  return response("OK");
}

// Attendance data receiver
export async function POST(req: NextRequest) {
  const table = req.nextUrl.searchParams.get("table") ?? "";
  const body = await req.text();

  console.log("ADMS POST:", {
    table,
    body: body.substring(0, 1000),
  });

  try {
    if (table === "ATTLOG") {
      await handleAttLog(body);
    }

    return response("OK");
  } catch (error) {
    console.error("ADMS Error:", error);
    return new NextResponse("ERROR", { status: 500 });
  }
}

async function handleAttLog(body: string) {
  await dbConnect();

  const lines = body.split(/\r?\n/).filter(Boolean);

  for (const line of lines) {
    try {
      const fields = line.split("\t");

      if (fields.length < 4) {
        console.log("Invalid attendance line:", line);
        continue;
      }

      const deviceUid = fields[0]
        .trim()
        .replace(/^PIN=/i, "");

      const time = fields[1].trim();
      const status = fields[2].trim();
      const verify = fields[3].trim();

      if (!deviceUid || !time) continue;

      // Bangladesh local time (UTC+6)
      const punchTime = new Date(
        time.replace(" ", "T") + "+06:00"
      );

      if (isNaN(punchTime.getTime())) {
        console.log("Invalid punch time:", time);
        continue;
      }

      const student = await Student.findOne({ deviceUid });

      if (!student) {
        console.log("Student not found:", deviceUid);
        continue;
      }

      const verifyTypes: Record<string, string> = {
        "0": "Password",
        "1": "Fingerprint",
        "4": "Card",
        "15": "Face",
        "20": "Face + Fingerprint",
      };

      const attendanceStatuses: Record<string, string> = {
        "0": "Check-in",
        "1": "Check-out",
        "2": "Break-out",
        "3": "Break-in",
        "4": "Overtime-in",
        "5": "Overtime-out",
      };

      await Attendance.create({
        student: student._id,
        deviceUid,
        punchTime,
        verifyType: verifyTypes[verify] ?? "Unknown",
        status: attendanceStatuses[status] ?? "Unknown",
        rawPayload: line,
      });

      console.log("Attendance saved:", student.studentNameBn);

    } catch (error: unknown) {
      const mongoError = error as { code?: number };

      if (mongoError.code === 11000) {
        console.log("Duplicate punch ignored:", line);
      } else {
        console.error("Attendance save error:", error);
      }
    }
  }
}
