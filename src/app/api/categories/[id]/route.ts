import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const code = body.code ? String(body.code).trim() : null;
    const description = body.description ? String(body.description).trim() : null;

    if (!name) {
      return NextResponse.json(
        { error: "Ilmiy yo'nalish nomi bo'sh bo'lishi mumkin emas." },
        { status: 400 }
      );
    }

    const slug = slugify(body.slug || name) || id;
    const conflict = await prisma.category.findFirst({
      where: { slug, NOT: { id } },
    });

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name,
        slug: conflict ? `${slug}-${Date.now().toString().slice(-4)}` : slug,
        code,
        description,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Category update error:", error);
    return NextResponse.json(
      { error: "Yo'nalishni yangilashda xatolik yuz berdi." },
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
    const count = await prisma.publication.count({
      where: { categoryId: id },
    });

    if (count > 0) {
      return NextResponse.json(
        {
          error: `Ushbu yo'nalishga ${count} ta maqola/tezis biriktirilgan. Avval ularni boshqa yo'nalishga o'tkazing.`,
        },
        { status: 400 }
      );
    }

    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Category delete error:", error);
    return NextResponse.json(
      { error: "Yo'nalishni o'chirishda xatolik yuz berdi." },
      { status: 500 }
    );
  }
}
