
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  console.log("ZKTeco ADMS GET Request:", request.url);

  return new NextResponse("OK", {
    status: 200,
    headers: {
      "Content-Type": "text/plain",
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();

    console.log("ZKTeco ADMS POST Received:", body);

    return new NextResponse("OK", {
      status: 200,
      headers: {
        "Content-Type": "text/plain",
      },
    });
  } catch (error) {
    console.error("ADMS Receiver Error:", error);

    return NextResponse.json(
      { success: false, message: "ADMS Error" },
      { status: 500 }
    );
  }
}
