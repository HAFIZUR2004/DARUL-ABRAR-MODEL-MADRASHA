import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

export const runtime = "nodejs";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: "Image file পাওয়া যায়নি",
        },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        {
          success: false,
          error: "শুধুমাত্র image upload করা যাবে",
        },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Image size সর্বোচ্চ 5MB হতে হবে",
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();

    const buffer = Buffer.from(bytes);

    const imageUrl = await new Promise<string>(
      (resolve, reject) => {
        const uploadStream =
          cloudinary.uploader.upload_stream(
            {
              folder: "students",
              resource_type: "image",
            },
            (error, result) => {
              if (error) {
                reject(error);
                return;
              }

              if (!result?.secure_url) {
                reject(
                  new Error(
                    "Cloudinary image URL পাওয়া যায়নি"
                  )
                );

                return;
              }

              resolve(result.secure_url);
            }
          );

        uploadStream.end(buffer);
      }
    );

    return NextResponse.json(
      {
        success: true,
        url: imageUrl,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Student Image Upload Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Image upload failed",
      },
      { status: 500 }
    );
  }
}