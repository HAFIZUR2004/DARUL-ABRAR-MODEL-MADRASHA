import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sn = req.nextUrl.searchParams.get("SN") ?? "";
  console.log("🔄 Device getrequest ping from SN:", sn);

  return new NextResponse("OK", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

export async function POST(req: NextRequest) {
  const sn = req.nextUrl.searchParams.get("SN") ?? "";
  const body = await req.text();
  console.log("📩 Device getrequest POST from SN:", sn, "Body:", body);

  return new NextResponse("OK", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}