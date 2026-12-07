import Link from "next/link";
import type { Metadata } from "next";
import { PublishStatus } from "@prisma/client";
import { BookOpen, Calendar, Download, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateUz } from "@/lib/utils";
import { IssueCover } from "@/components/IssueCover";
import { DownloadButton } from "@/components/DownloadButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jurnallar arxivi",
  description: "Chop etilgan barcha ilmiy jurnal sonlari arxivi.",
};

export default async function JournalsArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; q?: string }>;
}) {
  const params = await searchParams;
  const selectedYear = params.year ? Number(params.year) : null;
  const q = params.q?.trim() || "";

  const allYearsRaw = await prisma.journalIssue.findMany({
    where: { status: PublishStatus.PUBLISHED },
    select: { year: true },
    distinct: ["year"],
    orderBy: { year: "desc" },
  });
  const years = allYearsRaw.map((y) => y.year);

  const issues = await prisma.journalIssue.findMany({
    where: {
      status: PublishStatus.PUBLISHED,
      ...(selectedYear ? { year: selectedYear } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { description: { contains: q } },
            ],
          }
        : {}),
    },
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
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-sky-400">
          Elektron arxiv
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-slate-900 dark:text-white">
          Jurnallar arxivi
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Jurnalning barcha chop etilgan sonlari bilan yillar kesimida tanishing,
          mundarijani ko&apos;ring yoki to&apos;liq PDF to&apos;plamni yuklab oling.
        </p>

        {/* Year Filter Pills & Search */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/jurnallar"
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                !selectedYear
                  ? "bg-navy-900 text-white dark:bg-sky-600"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-navy-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              Barcha yillar ({allYearsRaw.length > 0 ? "Barchasi" : "0"})
            </Link>
            {years.map((yr) => (
              <Link
                key={yr}
                href={`/jurnallar?year=${yr}`}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  selectedYear === yr
                    ? "bg-navy-900 text-white dark:bg-sky-600"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-navy-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {yr}-yil
              </Link>
            ))}
          </div>

          <form action="/jurnallar" method="GET" className="flex items-center gap-2">
            {selectedYear && (
              <input type="hidden" name="year" value={selectedYear} />
            )}
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Son bo'yicha qidirish..."
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="rounded-lg bg-navy-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-900 dark:bg-navy-700"
            >
              Izlash
            </button>
          </form>
        </div>
      </div>

      {/* Issues Grid */}
      {issues.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-medium text-slate-600 dark:text-slate-400">
            Tanlangan mezon bo&apos;yicha jurnal sonlari topilmadi.
          </p>
          <Link
            href="/jurnallar"
            className="mt-4 inline-block text-sm font-semibold text-navy-700 hover:underline dark:text-sky-400"
          >
            Filtrni tozalash
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-navy-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-navy-600"
            >
              <div>
                <Link
                  href={`/jurnallar/${issue.slug}`}
                  className="mx-auto block max-w-[230px] transition-transform group-hover:-translate-y-1"
                >
                  <IssueCover
                    title={issue.title}
                    year={issue.year}
                    volume={issue.volume}
                    issueNumber={issue.issueNumber}
                    issn={issue.issn}
                    coverImage={issue.coverImage}
                  />
                </Link>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-navy-100 px-2.5 py-0.5 font-semibold text-navy-900 dark:bg-navy-900/70 dark:text-sky-200">
                    {issue.year}-yil • {issue.volume}-tom, {issue.issueNumber}-son
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                    <FileText className="h-3.5 w-3.5" />
                    {issue._count.publications} ta maqola/tezis
                  </span>
                </div>

                <h2 className="mt-3 font-serif text-xl font-bold text-slate-900 group-hover:text-navy-800 dark:text-white dark:group-hover:text-sky-300">
                  <Link href={`/jurnallar/${issue.slug}`}>{issue.title}</Link>
                </h2>

                {issue.description && (
                  <p className="mt-2 text-sm text-slate-600 line-clamp-2 dark:text-slate-400">
                    {issue.description}
                  </p>
                )}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDateUz(issue.publishedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Download className="h-3.5 w-3.5" />
                    {issue.downloads} yuklab olish
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/jurnallar/${issue.slug}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-navy-800 dark:bg-sky-600 dark:hover:bg-sky-500"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Mundarijani ochish</span>
                  </Link>
                  {issue.fullPdfUrl && (
                    <DownloadButton
                      pdfUrl={issue.fullPdfUrl}
                      entityType="issue"
                      entityId={issue.id}
                      label="PDF"
                      variant="compact"
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
