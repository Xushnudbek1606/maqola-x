import { NextRequest, NextResponse } from "next/server";
import * as fs from "fs/promises";
import * as path from "path";

const MIME_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (!segments || segments.length === 0) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const candidateRoots = [
    path.resolve(process.cwd(), "public", "uploads"),
    path.resolve("/tmp", "uploads"),
  ];

  for (const root of candidateRoots) {
    const resolvedPath = path.resolve(root, ...segments);
    if (!resolvedPath.startsWith(root + path.sep)) {
      continue;
    }
    try {
      const fileBuffer = await fs.readFile(resolvedPath);
      const ext = path.extname(resolvedPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || "application/octet-stream";

      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=3600",
        },
      });
    } catch {
      // try next root
    }
  }

  return new NextResponse("Fayl topilmadi", { status: 404 });
}
