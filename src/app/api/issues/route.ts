import { NextRequest, NextResponse } from "next/server";
import { PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/constants";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get("all") === "1";

  const issues = await prisma.journalIssue.findMany({
    where: includeAll ? undefined : { status: PublishStatus.PUBLISHED },
    orderBy: [{ year: "desc" }, { issueNumber: "desc" }, { publishedAt: "desc" }],
    include: {
      _count: {
        select: { publications: true },
      },
    },
  });

  return NextResponse.json(issues);
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const year = Number(body.year) || new Date().getFullYear();
    const volume = Number(body.volume) || 1;
    const issueNumber = Number(body.issueNumber) || 1;
    const issn = String(body.issn || SITE_CONFIG.issn).trim();
    const description = body.description ? String(body.description).trim() : null;
    const coverImage = body.coverImage ? String(body.coverImage).trim() : null;
    const fullPdfUrl = body.fullPdfUrl ? String(body.fullPdfUrl).trim() : null;
    const status =
      body.status === "DRAFT" ? PublishStatus.DRAFT : PublishStatus.PUBLISHED;
    const publishedAt = body.publishedAt
      ? new Date(body.publishedAt)
      : new Date();

    if (!title) {
      return NextResponse.json(
        { error: "Jurnal soni sarlavhasi kiritilishi shart." },
        { status: 400 }
      );
    }

    let slug = slugify(body.slug || title);
    if (!slug) slug = `jurnal-${year}-${issueNumber}-son`;

    const existing = await prisma.journalIssue.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const created = await prisma.journalIssue.create({
      data: {
        title,
        slug,
        year,
        volume,
        issueNumber,
        issn,
        description,
        coverImage,
        fullPdfUrl,
        status,
        publishedAt,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Issue create error:", error);
    return NextResponse.json(
      { error: "Jurnal sonini yaratishda xatolik yuz berdi." },
      { status: 500 }
    );
  }
}
