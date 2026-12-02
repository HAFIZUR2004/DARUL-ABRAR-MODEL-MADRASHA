import { NextResponse } from "next/server";

export const runtime = "nodejs";

function getSafeFilename(url: string, contentType: string) {
  try {
    const pathname = new URL(url).pathname;
    const originalName = pathname.split("/").pop() || "gallery-media";

    const cleanName = decodeURIComponent(originalName)
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .replace(/-+/g, "-");

    if (cleanName.includes(".")) {
      return cleanName;
    }

    if (contentType.includes("video")) {
      return `${cleanName}.mp4`;
    }

    if (contentType.includes("png")) {
      return `${cleanName}.png`;
    }

    if (contentType.includes("webp")) {
      return `${cleanName}.webp`;
    }

    return `${cleanName}.jpg`;
  } catch {
    return contentType.includes("video")
      ? "gallery-video.mp4"
      : "gallery-image.jpg";
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const mediaUrl = searchParams.get("url");

    if (!mediaUrl) {
      return NextResponse.json(
        {
          success: false,
          error: "Media URL is required",
        },
        { status: 400 },
      );
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(mediaUrl);
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid media URL",
        },
        { status: 400 },
      );
    }

    // Only allow Cloudinary URLs
    if (
      parsedUrl.protocol !== "https:" ||
      !parsedUrl.hostname.endsWith("cloudinary.com")
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Only Cloudinary media is allowed",
        },
        { status: 403 },
      );
    }

    const response = await fetch(parsedUrl.toString(), {
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          error: "Unable to fetch media from Cloudinary",
        },
        { status: response.status },
      );
    }

    const contentType =
      response.headers.get("content-type") ||
      "application/octet-stream";

    const contentLength =
      response.headers.get("content-length");

    const filename = getSafeFilename(
      parsedUrl.toString(),
      contentType,
    );

    const headers = new Headers();

    headers.set(
      "Content-Type",
      contentType,
    );

    headers.set(
      "Content-Disposition",
      `attachment; filename="${filename}"`,
    );

    headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate",
    );

    if (contentLength) {
      headers.set(
        "Content-Length",
        contentLength,
      );
    }

    return new NextResponse(response.body, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error(
      "Gallery download error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error: "Download failed",
      },
      { status: 500 },
    );
  }
}