import { NextRequest, NextResponse } from "next/server";
import * as fs from "fs/promises";
import * as path from "path";
import { requireAdminApi } from "@/lib/auth";
import { slugify } from "@/lib/utils";

const ALLOWED_IMAGE_EXT = [".jpg", ".jpeg", ".png", ".webp", ".svg"];
const ALLOWED_PDF_EXT = [".pdf"];

function getWritableUploadsBase(): string {
  const isServerless = Boolean(
    process.env.NETLIFY ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.VERCEL
  );
  if (isServerless) {
    return path.join("/tmp", "uploads");
  }
  return path.join(process.cwd(), "public", "uploads");
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const folderRaw = String(formData.get("folder") || "pdfs");
    const folder = folderRaw === "covers" ? "covers" : "pdfs";

    if (!file || file.size === 0) {
      return NextResponse.json(
        { error: "Yuklash uchun fayl tanlanmadi." },
        { status: 400 }
      );
    }

    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Fayl hajmi 50 MB dan oshmasligi kerak." },
        { status: 400 }
      );
    }

    const originalName = file.name || "file";
    const ext = path.extname(originalName).toLowerCase();
    const baseName = slugify(path.basename(originalName, ext)) || "hujjat";

    if (folder === "covers" && !ALLOWED_IMAGE_EXT.includes(ext)) {
      return NextResponse.json(
        {
          error:
            "Muqova uchun faqat JPG, PNG, WEBP yoki SVG rasm formatlari ruxsat etilgan.",
        },
        { status: 400 }
      );
    }

    if (folder === "pdfs" && !ALLOWED_PDF_EXT.includes(ext)) {
      return NextResponse.json(
        { error: "Faqat PDF formatidagi hujjatlarni yuklash mumkin." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(getWritableUploadsBase(), folder);
    await fs.mkdir(uploadDir, { recursive: true });

    const uniqueName = `${Date.now()}-${baseName}${ext}`;
    const targetPath = path.join(uploadDir, uniqueName);

    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(targetPath, Buffer.from(arrayBuffer));

    return NextResponse.json({
      url: `/uploads/${folder}/${uniqueName}`,
      fileName: uniqueName,
    });
  } catch (error) {
    console.error("Upload xatoligi:", error);
    return NextResponse.json(
      { error: "Faylni saqlashda kutilmagan xatolik yuz berdi." },
      { status: 500 }
    );
  }
}
