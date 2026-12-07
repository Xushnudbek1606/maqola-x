import Link from "next/link";
import type { Metadata } from "next";
import { PublishStatus } from "@prisma/client";
import { ArrowUpRight, Calendar, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateUz } from "@/lib/utils";
import { IssueCover } from "@/components/IssueCover";
import { IssueActionsAndViewer } from "@/components/IssueActionsAndViewer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "To'liq jurnal PDF to'plamlari",
  description: "Barcha chop etilgan jurnal sonlarining to'liq PDF to'plamlari katalogi.",
};

export default async function FullJournalsPdfCatalogPage() {
  const issues = await prisma.journalIssue.findMany({
    where: { status: PublishStatus.PUBLISHED },
    orderBy: [{ year: "desc" }, { issueNumber: "desc" }, { publishedAt: "desc" }],
    include: {
      _count: {
        select: {
          publications: { where: { status: PublishStatus.PUBLISHED } },
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-sky-400">
          To&apos;liq nashrlar arxivi
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-slate-900 dark:text-white">
          To&apos;liq jurnal PDF to&apos;plamlari
        </h1>
        <p className="mt-2 max-w-3xl text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Har bir jurnal sonining yagona maketga jamlangan to&apos;liq elektron PDF
          nusxasini bevosita brauzerda o&apos;qing yoki yuklab oling.
        </p>
      </div>

      <div className="mt-8 space-y-6">
        {issues.map((issue) => (
          <div
            key={issue.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="md:col-span-3 lg:col-span-2 flex justify-center">
                <Link href={`/jurnallar/${issue.slug}`} className="w-40 block">
                  <IssueCover
                    title={issue.title}
                    year={issue.year}
                    volume={issue.volume}
                    issueNumber={issue.issueNumber}
                    issn={issue.issn}
                    coverImage={issue.coverImage}
                  />
                </Link>
              </div>

              <div className="md:col-span-9 lg:col-span-10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-md bg-navy-900 px-2.5 py-1 font-semibold text-white dark:bg-navy-700">
                      {issue.year}-yil • {issue.volume}-tom, {issue.issueNumber}-son
                    </span>
                    <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      ISSN {issue.issn}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDateUz(issue.publishedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                      <FileText className="h-3.5 w-3.5" />
                      {issue._count.publications} ta nashr
                    </span>
                  </div>

                  <Link
                    href={`/jurnallar/${issue.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline dark:text-sky-400"
                  >
                    <span>Son mundarijasiga o&apos;tish</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <h2 className="mt-2.5 font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  <Link
                    href={`/jurnallar/${issue.slug}`}
                    className="hover:text-navy-800 dark:hover:text-sky-300"
                  >
                    {issue.title}
                  </Link>
                </h2>

                {issue.description && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {issue.description}
                  </p>
                )}

                <IssueActionsAndViewer
                  issueId={issue.id}
                  issueTitle={issue.title}
                  fullPdfUrl={issue.fullPdfUrl}
                  initialDownloads={issue.downloads}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
