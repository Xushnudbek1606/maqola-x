import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { IssueForm } from "@/components/admin/IssueForm";

export const dynamic = "force-dynamic";

export default async function AdminEditIssuePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const issue = await prisma.journalIssue.findUnique({
    where: { id },
    include: {
      publications: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: {
          category: { select: { name: true } },
        },
      },
    },
  });

  if (!issue) {
    notFound();
  }

  return (
    <IssueForm
      mode="edit"
      initialData={{
        id: issue.id,
        title: issue.title,
        slug: issue.slug,
        year: issue.year,
        volume: issue.volume,
        issueNumber: issue.issueNumber,
        issn: issue.issn,
        description: issue.description,
        coverImage: issue.coverImage,
        fullPdfUrl: issue.fullPdfUrl,
        publishedAt: issue.publishedAt.toISOString(),
        status: issue.status,
        publications: issue.publications,
      }}
    />
  );
}
