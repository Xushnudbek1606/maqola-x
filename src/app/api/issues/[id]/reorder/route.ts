import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;

  try {
    const body = await request.json();
    const orderedIds: string[] = Array.isArray(body.orderedIds)
      ? body.orderedIds
      : [];

    await prisma.$transaction(
      orderedIds.map((pubId, idx) =>
        prisma.publication.updateMany({
          where: { id: pubId, journalIssueId: id },
          data: { sortOrder: idx + 1 },
        })
      )
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Issue reorder error:", error);
    return NextResponse.json(
      { error: "Tartibni saqlashda xatolik yuz berdi." },
      { status: 500 }
    );
  }
}
