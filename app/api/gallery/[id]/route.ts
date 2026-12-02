import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Gallery from "@/models/Gallery";
import cloudinary from "@/lib/cloudinary";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

/* =========================================================
   GET — Single item download (redirect)
========================================================= */

export async function GET(
  _req: Request,
  { params }: RouteContext
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Gallery ID is required" },
        { status: 400 }
      );
    }

    const item = await Gallery.findById(id).lean();

    if (!item) {
      return NextResponse.json(
        { success: false, error: "Gallery item not found" },
        { status: 404 }
      );
    }

    /**
     * New records: use Cloudinary publicId for proper attachment download.
     */
    if (item.publicId) {
      const downloadUrl = cloudinary.url(item.publicId, {
        secure: true,
        resource_type:
          item.resourceType === "video" ? "video" : "image",
        flags: "attachment",
      });

      return NextResponse.redirect(downloadUrl);
    }

    /**
     * Old records: fallback to existing URL.
     */
    if (item.url) {
      return NextResponse.redirect(item.url);
    }

    return NextResponse.json(
      { success: false, error: "Media URL not found" },
      { status: 404 }
    );
  } catch (error: any) {
    console.error("Gallery Download Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Download failed",
      },
      { status: 500 }
    );
  }
}

/* =========================================================
   DELETE — Remove from Cloudinary + MongoDB
========================================================= */

export async function DELETE(
  _req: Request,
  { params }: RouteContext
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Gallery ID is required" },
        { status: 400 }
      );
    }

    const item = await Gallery.findById(id);

    if (!item) {
      return NextResponse.json(
        { success: false, error: "Gallery item not found" },
        { status: 404 }
      );
    }

    /* -----------------------------------------
       1. Delete from Cloudinary (if publicId exists)
    ----------------------------------------- */

    if (item.publicId) {
      try {
        const resourceType =
          item.resourceType === "video" ? "video" : "image";

        const result = await cloudinary.uploader.destroy(
          item.publicId,
          {
            resource_type: resourceType,
            invalidate: true, // purge CDN cache
          }
        );

        console.log(
          `Cloudinary delete [${resourceType}] ${item.publicId}:`,
          result.result
        );

        // "not found" is acceptable — file may already be gone
        if (result.result !== "ok" && result.result !== "not found") {
          console.warn(
            "Cloudinary delete returned unexpected result:",
            result
          );
        }
      } catch (cloudErr: any) {
        // Log but don't block DB deletion — orphan file is better
        // than a stuck record. Handle cleanup separately if needed.
        console.error(
          "Cloudinary delete failed:",
          cloudErr?.message || cloudErr
        );
      }
    } else {
      console.warn(
        `Item ${id} has no publicId — skipping Cloudinary delete`
      );
    }

    /* -----------------------------------------
       2. Delete from MongoDB
    ----------------------------------------- */

    await Gallery.findByIdAndDelete(id);

    return NextResponse.json(
      { success: true, message: "Gallery item deleted" },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("=================================");
    console.error("GALLERY DELETE ERROR:");
    console.error(error);
    console.error("=================================");

    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Delete failed",
      },
      { status: 500 }
    );
  }
}