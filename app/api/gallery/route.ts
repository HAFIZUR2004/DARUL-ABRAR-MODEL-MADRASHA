import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Gallery from "@/models/Gallery";

export const runtime = "nodejs";

/* =========================================================
   GET ALL GALLERY ITEMS
========================================================= */

export async function GET() {
  try {
    await dbConnect();

    const items = await Gallery.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: items,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("=================================");
    console.error("GALLERY GET ERROR:");
    console.error(error);
    console.error("=================================");

    return NextResponse.json(
      {
        success: false,
        error:
          error?.message || "Failed to fetch gallery items",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   CREATE GALLERY ITEM
========================================================= */

export async function POST(req: Request) {
  try {
    await dbConnect();

    const body = await req.json();

    console.log("Gallery POST body:", body);

    const {
      title,
      category,
      url,
      thumbnail,
      mediaType,
      publicId,
      resourceType,
    } = body;

    /* -----------------------------
       VALIDATION
    ----------------------------- */

    if (!title || !String(title).trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Title is required",
        },
        { status: 400 }
      );
    }

    if (!category || !String(category).trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Category is required",
        },
        { status: 400 }
      );
    }

    if (!url || !String(url).trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Media URL is required",
        },
        { status: 400 }
      );
    }

    const finalMediaType =
      mediaType === "video" ? "video" : "image";

    const finalResourceType =
      resourceType === "video" ? "video" : "image";

    /* -----------------------------
       CREATE
    ----------------------------- */

    const item = await Gallery.create({
      title: String(title).trim(),
      category: String(category).trim(),
      url: String(url).trim(),

      thumbnail:
        thumbnail && String(thumbnail).trim()
          ? String(thumbnail).trim()
          : "",

      mediaType: finalMediaType,

      publicId:
        publicId && String(publicId).trim()
          ? String(publicId).trim()
          : "",

      resourceType: finalResourceType,
    });

    console.log("Gallery item created:", item._id);

    return NextResponse.json(
      {
        success: true,
        data: item,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("=================================");
    console.error("GALLERY POST ERROR:");
    console.error(error);
    console.error("=================================");

    return NextResponse.json(
      {
        success: false,
        error:
          error?.message ||
          "Failed to create gallery item",
      },
      { status: 500 }
    );
  }
}