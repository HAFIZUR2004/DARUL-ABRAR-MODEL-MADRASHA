import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Event from "@/models/Event";
import mongoose from "mongoose";

/* =========================================================
   GET SINGLE EVENT
========================================================= */

export async function GET(
  req: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid event ID",
        },
        { status: 400 }
      );
    }

    const event = await Event.findById(id);

    if (!event) {
      return NextResponse.json(
        {
          success: false,
          message: "Event not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: event,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET EVENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch event",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   UPDATE EVENT
========================================================= */

export async function PATCH(
  req: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid event ID",
        },
        { status: 400 }
      );
    }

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

    const event = await Event.findByIdAndUpdate(
      id,
      {
        tag: tag?.trim() || "📅",
        dateBn: dateBn.trim(),
        dateEn: dateEn.trim(),
        titleBn: titleBn.trim(),
        titleEn: titleEn.trim(),
        timeBn: timeBn.trim(),
        timeEn: timeEn.trim(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!event) {
      return NextResponse.json(
        {
          success: false,
          message: "Event not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Event updated successfully",
        data: event,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("UPDATE EVENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update event",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   DELETE EVENT
========================================================= */

export async function DELETE(
  req: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid event ID",
        },
        { status: 400 }
      );
    }

    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return NextResponse.json(
        {
          success: false,
          message: "Event not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Event deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE EVENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete event",
      },
      { status: 500 }
    );
  }
}