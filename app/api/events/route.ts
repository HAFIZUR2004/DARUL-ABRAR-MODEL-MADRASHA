import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Event from "@/models/Event";

/* =========================================================
   GET ALL EVENTS
========================================================= */

export async function GET() {
  try {
    await dbConnect();

    const events = await Event.find()
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: events,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET EVENTS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch events",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   CREATE EVENT
========================================================= */

export async function POST(req: Request) {
  try {
    await dbConnect();

    const body = await req.json();

    const {
      tag,
      dateBn,
      dateEn,
      titleBn,
      titleEn,
      timeBn,
      timeEn,
    } = body;

    if (!dateBn?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "বাংলা তারিখ দিন",
        },
        { status: 400 }
      );
    }

    if (!dateEn?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "English date দিন",
        },
        { status: 400 }
      );
    }

    if (!titleBn?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "বাংলা শিরোনাম দিন",
        },
        { status: 400 }
      );
    }

    if (!titleEn?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "English title দিন",
        },
        { status: 400 }
      );
    }

    if (!timeBn?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "বাংলা সময় দিন",
        },
        { status: 400 }
      );
    }

    if (!timeEn?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "English time দিন",
        },
        { status: 400 }
      );
    }

    const event = await Event.create({
      tag: tag?.trim() || "📅",
      dateBn: dateBn.trim(),
      dateEn: dateEn.trim(),
      titleBn: titleBn.trim(),
      titleEn: titleEn.trim(),
      timeBn: timeBn.trim(),
      timeEn: timeEn.trim(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Event created successfully",
        data: event,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE EVENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create event",
      },
      { status: 500 }
    );
  }
}