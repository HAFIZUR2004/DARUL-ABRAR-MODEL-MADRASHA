import { dbConnect } from "@/lib/mongodb";
import Admission from "@/models/Admission";
import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ফাইল চেক
const isFile = (value: FormDataEntryValue): value is File => {
  return value instanceof File && value.size > 0;
};

// Cloudinary আপলোড
const uploadToCloudinary = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: "admissions", resource_type: "auto" },
        (error, result) => {
          if (error || !result) reject(error || new Error("Upload failed"));
          else resolve(result.secure_url);
        }
      )
      .end(buffer);
  });
};

// ==================== POST ====================
export async function POST(req: Request) {
  try {
    await dbConnect();

    const formData = await req.formData();
    const studentData: Record<string, string> = {};
    let photoUrl = "";

    // প্রতিটি ফিল্ড প্রসেস
    for (const [key, value] of formData.entries()) {
      if (key === "status") continue;

      if (isFile(value)) {
        // Cloudinary তে আপলোড
        photoUrl = await uploadToCloudinary(value);
      } else {
        studentData[key] = value.toString();
      }
    }

    // Admission ID জেনারেশন
    const count = await Admission.countDocuments();
    const generatedId = `ADM-${new Date().getFullYear()}-${(count + 1)
      .toString()
      .padStart(4, "0")}`;

    // ফাইনাল ডাটা
    const finalData = {
      ...studentData,
      studentPhoto: photoUrl,
      admissionId: generatedId,
      status: (formData.get("status") as string) || "pending",
      admissionDate: new Date(),
    };

    const newAdmission = await Admission.create(finalData);

    return NextResponse.json(
      {
        success: true,
        message: "Application submitted successfully",
        data: newAdmission,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Admission POST Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal Server Error",
      },
      { status: 500 }
    );
  }
}

// ==================== GET ====================
export async function GET() {
  try {
    await dbConnect();

    const admissions = await Admission.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      { success: true, data: admissions },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch (error: unknown) {
    console.error("Admission GET Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch data" },
      { status: 500 }
    );
  }
}