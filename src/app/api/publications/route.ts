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

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get("all") === "1";
  const typeParam = searchParams.get("type");
  const issueId = searchParams.get("issueId");
  const categoryId = searchParams.get("categoryId");
  const q = searchParams.get("q")?.trim();

  const where: Record<string, unknown> = {};
  if (!includeAll) {
    where.status = PublishStatus.PUBLISHED;
  }
  if (typeParam && ["MAQOLA", "TEZIS", "KONFERENSIYA"].includes(typeParam)) {
    where.type = typeParam;
  }
  if (issueId) {
    where.journalIssueId = issueId;
  }
  if (categoryId) {
    where.categoryId = categoryId;
  }
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { authors: { contains: q } },
      { keywords: { contains: q } },
      { doi: { contains: q } },
      { udk: { contains: q } },
    ];
  }

  const publications = await prisma.publication.findMany({
    where,
    orderBy: [{ publishedAt: "desc" }, { sortOrder: "asc" }],
    include: {
      journalIssue: true,
      category: true,
    },
  });

  return NextResponse.json(publications);
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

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
    if (!slug) slug = `nashr-${Date.now()}`;

    const existing = await prisma.publication.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const created = await prisma.publication.create({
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

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Publication create error:", error);
    return NextResponse.json(
      { error: "Maqola/tezisni saqlashda xatolik yuz berdi." },
      { status: 500 }
    );
  }
}
