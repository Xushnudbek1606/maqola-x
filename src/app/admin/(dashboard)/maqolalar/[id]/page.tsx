import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PublicationForm } from "@/components/admin/PublicationForm";

export const dynamic = "force-dynamic";

export default async function AdminEditPublicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [pub, issues, categories] = await Promise.all([
    prisma.publication.findUnique({ where: { id } }),
    prisma.journalIssue.findMany({
      orderBy: [{ year: "desc" }, { issueNumber: "desc" }],
      select: { id: true, title: true, year: true },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    }),
  ]);

  if (!pub) {
    notFound();
  }

  return (
    <PublicationForm
      mode="edit"
      issues={issues}
      categories={categories}
      initialData={{
        id: pub.id,
        title: pub.title,
        slug: pub.slug,
        type: pub.type,
        journalIssueId: pub.journalIssueId,
        categoryId: pub.categoryId,
        authors: pub.authors,
        pages: pub.pages,
        sortOrder: pub.sortOrder,
        udk: pub.udk,
        doi: pub.doi,
        abstract: pub.abstract,
        keywords: pub.keywords,
        content: pub.content,
        pdfUrl: pub.pdfUrl,
        status: pub.status,
        publishedAt: pub.publishedAt.toISOString(),
      }}
    />
  );
}
