import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const updated = await prisma.journalIssue.update({
      where: { id },
      data: { downloads: { increment: 1 } },
      select: { downloads: true },
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ downloads: 0 }, { status: 404 });
  }
}
