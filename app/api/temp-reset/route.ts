import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function GET() {
  await dbConnect();

  const results: any = {};

  // Teacher (admin) password reset
  const teacherHash = await bcrypt.hash("admin123", 10);
  const t = await User.updateOne(
    { id: "t101" },
    { $set: { password: teacherHash, role: "admin" } }
  );
  results.teacher = { matched: t.matchedCount, modified: t.modifiedCount };

  // Student password reset
  const studentHash = await bcrypt.hash("student123", 10);
  const s = await User.updateOne(
    { id: "s101" },
    { $set: { password: studentHash } }
  );
  results.student = { matched: s.matchedCount, modified: s.modifiedCount };

  return NextResponse.json({
    success: true,
    message: "Passwords reset done",
    results,
    credentials: {
      admin: { id: "t101", password: "admin123" },
      student: { id: "s101", password: "student123" },
    },
  });
}