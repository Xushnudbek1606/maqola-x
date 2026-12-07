import { NextRequest, NextResponse } from "next/server";
import { PublicationType, PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { slugify } from "@/lib/utils";

function parsePublicationType(raw: string | undefined): PublicationType {
  if (raw === "TEZIS") return PublicationType.TEZIS;
  if (raw === "KONFERENSIYA") return PublicationType.KONFERENSIYA;
  return PublicationType.MAQOLA;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const publication = await prisma.publication.findUnique({
    where: { id },
    include: {
      journalIssue: true,
      category: true,
    },
  });

  if (!publication) {
    return NextResponse.json(
      { error: "Maqola yoki tezis topilmadi." },
      { status: 404 }
    );
  }

  return NextResponse.json(publication);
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
    const authors = String(body.authors || "").trim();
    const abstract = String(body.abstract || "").trim();
    const keywords = String(body.keywords || "").trim();
    const content = body.content ? String(body.content).trim() : null;
    const pdfUrl = body.pdfUrl ? String(body.pdfUrl).trim() : null;
    const pages = String(body.pages || "1–8").trim();
    const sortOrder = Number(body.sortOrder) || 1;
    const udk = body.udk ? String(body.udk).trim() : null;
    const doi = body.doi ? String(body.doi).trim() : null;
    const journalIssueId = String(body.journalIssueId || "").trim();
    const categoryId = String(body.categoryId || "").trim();
    const type = parsePublicationType(body.type);
    const status =
      body.status === "DRAFT" ? PublishStatus.DRAFT : PublishStatus.PUBLISHED;
    const publishedAt = body.publishedAt
      ? new Date(body.publishedAt)
      : new Date();

    if (!title || !authors || !abstract || !journalIssueId || !categoryId) {
      return NextResponse.json(
        {
          error:
            "Sarlavha, mualliflar, annotatsiya, jurnal soni va ilmiy yo'nalish kiritilishi shart.",
        },
        { status: 400 }
      );
    }

    let slug = slugify(body.slug || title);
    if (!slug) slug = id;

    const conflict = await prisma.publication.findFirst({
      where: { slug, NOT: { id } },
    });
    if (conflict) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const updated = await prisma.publication.update({
      where: { id },
      data: {
        title,
        slug,
        type,
        authors,
        abstract,
        keywords,
        content,
        pdfUrl,
        pages,
        sortOrder,
        udk,
        doi,
        status,
        publishedAt,
        journalIssueId,
        categoryId,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Publication update error:", error);
    return NextResponse.json(
      { error: "Maqola/tezisni yangilashda xatolik yuz berdi." },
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
    await prisma.publication.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Publication delete error:", error);
    return NextResponse.json(
      { error: "Maqola/tezisni o'chirishda xatolik yuz berdi." },
      { status: 500 }
    );
  }
}
