import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { publications: true },
      },
    },
  });
  return NextResponse.json(categories);
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const code = body.code ? String(body.code).trim() : null;
    const description = body.description ? String(body.description).trim() : null;

    if (!name) {
      return NextResponse.json(
        { error: "Ilmiy yo'nalish nomi kiritilishi shart." },
        { status: 400 }
      );
    }

    let slug = slugify(body.slug || name);
    if (!slug) slug = `yonalish-${Date.now()}`;

    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Math.floor(100 + Math.random() * 900)}`;
    }

    const created = await prisma.category.create({
      data: { name, slug, code, description },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Category create error:", error);
    return NextResponse.json(
      { error: "Yo'nalishni saqlashda xatolik yuz berdi." },
      { status: 500 }
    );
  }
}
