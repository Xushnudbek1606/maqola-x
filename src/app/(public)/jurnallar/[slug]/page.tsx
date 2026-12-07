import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PublishStatus } from "@prisma/client";
import {
  ArrowUpRight,
  Calendar,
  ChevronRight,
  Eye,
  FileText,
  Layers,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PUBLICATION_TYPE_SHORT } from "@/lib/constants";
import { formatAuthorsShort, formatDateUz } from "@/lib/utils";
import { IssueCover } from "@/components/IssueCover";
import { IssueActionsAndViewer } from "@/components/IssueActionsAndViewer";
import { DownloadButton } from "@/components/DownloadButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const issue = await prisma.journalIssue.findUnique({ where: { slug } });
  if (!issue) return { title: "Jurnal topilmadi" };
  return {
    title: issue.title,
    description: issue.description || `${issue.title} mundarijasi va maqolalari`,
  };
}

export default async function SingleJournalIssuePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const issue = await prisma.journalIssue.findUnique({
    where: { slug },
    include: {
      publications: {
        where: { status: PublishStatus.PUBLISHED },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: { category: true },
      },
    },
  });

  if (!issue || issue.status !== PublishStatus.PUBLISHED) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Yo'l ko'rsatkich"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
      >
        <Link href="/" className="hover:text-navy-800 dark:hover:text-white">
          Bosh sahifa
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href="/jurnallar"
          className="hover:text-navy-800 dark:hover:text-white"
        >
          Jurnallar
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-slate-900 dark:text-slate-200 font-semibold">
          {issue.title}
        </span>
      </nav>

      {/* Top Issue Showcase Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4 xl:col-span-3 flex justify-center">
            <div className="w-60 sm:w-64">
              <IssueCover
                title={issue.title}
                year={issue.year}
                volume={issue.volume}
                issueNumber={issue.issueNumber}
                issn={issue.issn}
                coverImage={issue.coverImage}
              />
            </div>
          </div>

          <div className="lg:col-span-8 xl:col-span-9">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-navy-900 px-3 py-1 font-semibold text-white dark:bg-navy-700">
                {issue.year}-yil • {issue.volume}-tom, {issue.issueNumber}-son
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                ISSN {issue.issn}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                Chop etilgan: {formatDateUz(issue.publishedAt)}
              </span>
            </div>

            <h1 className="mt-3 font-serif text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              {issue.title}
            </h1>

            {issue.description && (
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {issue.description}
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-500">
                  Nashr yili
                </div>
                <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {issue.year}-yil
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-500">
                  Tom / Son
                </div>
                <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {issue.volume}-tom, {issue.issueNumber}-son
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-500">
                  ISSN raqami
                </div>
                <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {issue.issn}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-500">
                  Jami nashrlar
                </div>
                <div className="mt-0.5 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {issue.publications.length} ta maqola/tezis
                </div>
              </div>
            </div>

            <IssueActionsAndViewer
              issueId={issue.id}
              issueTitle={issue.title}
              fullPdfUrl={issue.fullPdfUrl}
              initialDownloads={issue.downloads}
            />
          </div>
        </div>
      </section>

      {/* Jurnal mundarijasi (Table of Contents) */}
      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-sky-400">
              <Layers className="h-3.5 w-3.5" />
              <span>Son tarkibi</span>
            </div>
            <h2 className="mt-1 font-serif text-2xl font-bold text-slate-900 dark:text-white">
              Jurnal mundarijasi ({issue.publications.length} ta nashr)
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Maqola sarlavhasiga bosib to&apos;liq ma&apos;lumot va iqtibos olish sahifasiga o&apos;ting
          </p>
        </div>

        {issue.publications.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-500">
              Ushbu jurnal soniga hozircha maqolalar biriktirilmagan.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {issue.publications.map((pub, index) => {
              const badgeClass =
                pub.type === "MAQOLA"
                  ? "bg-navy-100 text-navy-900 border-navy-200 dark:bg-navy-900/70 dark:text-sky-200 dark:border-navy-700"
                  : pub.type === "TEZIS"
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
                    : "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800";

              return (
                <article
                  key={pub.id}
                  className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-navy-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-navy-600"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1 space-y-2">
                      {/* Meta badges */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-slate-400">
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                          {pub.pages}-bet
                        </span>
                        <span
                          className={`rounded-md border px-2.5 py-0.5 font-semibold ${badgeClass}`}
                        >
                          {PUBLICATION_TYPE_SHORT[pub.type] || pub.type}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {pub.category.name}
                        </span>
                        {pub.doi && (
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            DOI: {pub.doi}
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="font-serif text-lg font-bold leading-snug text-slate-900 group-hover:text-navy-800 dark:text-white dark:group-hover:text-sky-300">
                        <Link href={`/maqola/${pub.slug}`}>{pub.title}</Link>
                      </h3>

                      {/* Authors */}
                      <div className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <Users className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        <span>{formatAuthorsShort(pub.authors)}</span>
                      </div>
                    </div>

                    {/* Right actions */}
                    <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0 lg:flex-col lg:items-end">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/maqola/${pub.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:border-navy-700 hover:text-navy-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-400"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>Sahifasini ochish</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        {pub.pdfUrl && (
                          <DownloadButton
                            pdfUrl={pub.pdfUrl}
                            entityType="publication"
                            entityId={pub.id}
                            label="PDF"
                            variant="compact"
                          />
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          {pub.views} ko&apos;rilgan
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
