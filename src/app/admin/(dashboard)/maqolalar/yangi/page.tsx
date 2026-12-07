import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PublicationForm } from "@/components/admin/PublicationForm";

export const dynamic = "force-dynamic";

export default async function AdminNewPublicationPage({
  searchParams,
}: {
  searchParams: Promise<{ issueId?: string }>;
}) {
  const params = await searchParams;

  const [issues, categories] = await Promise.all([
    prisma.journalIssue.findMany({
      orderBy: [{ year: "desc" }, { issueNumber: "desc" }],
      select: { id: true, title: true, year: true },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    }),
  ]);

  if (issues.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Maqola qo&apos;shish uchun avval kamida bitta jurnal soni yaratilgan bo&apos;lishi kerak.
        </p>
        <Link
          href="/admin/jurnallar/yangi"
          className="mt-4 inline-block rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
        >
          Yangi jurnal soni yaratish
        </Link>
      </div>
    );
  }

  return (
    <PublicationForm
      mode="create"
      issues={issues}
      categories={categories}
      defaultIssueId={params.issueId}
    />
  );
}
