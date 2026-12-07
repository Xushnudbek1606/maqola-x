import { NextRequest, NextResponse } from "next/server";
import { PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/constants";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const issue = await prisma.journalIssue.findUnique({
    where: { id },
    include: {
      publications: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: { category: true },
      },
    },
  });

  if (!issue) {
    return NextResponse.json({ error: "Jurnal soni topilmadi." }, { status: 404 });
  }

  return NextResponse.json(issue);
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;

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
    if (!slug) slug = id;

    const conflict = await prisma.journalIssue.findFirst({
      where: { slug, NOT: { id } },
    });
    if (conflict) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const updated = await prisma.journalIssue.update({
      where: { id },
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

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Issue update error:", error);
    return NextResponse.json(
      { error: "Jurnal sonini yangilashda xatolik yuz berdi." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;

  try {
    await prisma.journalIssue.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Issue delete error:", error);
    return NextResponse.json(
      { error: "Jurnal sonini o'chirishda xatolik yuz berdi." },
      { status: 500 }
    );
  }
}
