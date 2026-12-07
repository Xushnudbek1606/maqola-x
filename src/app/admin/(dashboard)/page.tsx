import Link from "next/link";
import { PublicationType } from "@prisma/client";
import {
  BookCopy,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Pencil,
  Plus,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PUBLICATION_TYPE_SHORT, STATUS_LABELS } from "@/lib/constants";
import { formatDateUz } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardHomePage() {
  const [
    issuesCount,
    articlesCount,
    thesesCount,
    pubStats,
    issueStats,
    recentIssues,
    recentPublications,
  ] = await Promise.all([
    prisma.journalIssue.count(),
    prisma.publication.count({ where: { type: PublicationType.MAQOLA } }),
    prisma.publication.count({
      where: {
        type: { in: [PublicationType.TEZIS, PublicationType.KONFERENSIYA] },
      },
    }),
    prisma.publication.aggregate({
      _sum: { views: true, downloads: true },
    }),
    prisma.journalIssue.aggregate({
      _sum: { downloads: true },
    }),
    prisma.journalIssue.findMany({
      orderBy: [{ year: "desc" }, { issueNumber: "desc" }, { createdAt: "desc" }],
      take: 5,
      include: { _count: { select: { publications: true } } },
    }),
    prisma.publication.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { journalIssue: true, category: true },
    }),
  ]);

  const totalViews = pubStats._sum.views || 0;
  const totalDownloads =
    (pubStats._sum.downloads || 0) + (issueStats._sum.downloads || 0);

  return (
    <div className="space-y-8">
      {/* Header & Quick Create Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Boshqaruv paneli (Dashboard)
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Jurnal sonlari, maqolalar, tezislar va umumiy statistika ko&apos;rsatkichlari.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/jurnallar/yangi"
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-navy-800 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Plus className="h-4 w-4" />
            <span>Yangi jurnal soni</span>
          </Link>
          <Link
            href="/admin/maqolalar/yangi"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>Yangi maqola / tezis</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Jami jurnallar</span>
            <BookCopy className="h-4 w-4 text-navy-700 dark:text-sky-400" />
          </div>
          <div className="mt-2 font-serif text-3xl font-bold text-slate-900 dark:text-white">
            {issuesCount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Maqolalar</span>
            <FileText className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 font-serif text-3xl font-bold text-slate-900 dark:text-white">
            {articlesCount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Tezislar</span>
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-serif text-3xl font-bold text-slate-900 dark:text-white">
            {thesesCount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Jami ko&apos;rishlar</span>
            <Eye className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 font-serif text-3xl font-bold text-slate-900 dark:text-white">
            {totalViews}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">PDF yuklashlar</span>
            <Download className="h-4 w-4 text-purple-600" />
          </div>
          <div className="mt-2 font-serif text-3xl font-bold text-slate-900 dark:text-white">
            {totalDownloads}
          </div>
        </div>
      </div>

      {/* Two Tables: Recent Issues & Recent Publications */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent Issues */}
        <section className="xl:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
            <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
              Jurnal sonlari
            </h2>
            <Link
              href="/admin/jurnallar"
              className="text-xs font-semibold text-navy-700 hover:underline dark:text-sky-400"
            >
              Barchasi →
            </Link>
          </div>

          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {recentIssues.map((iss) => (
              <div
                key={iss.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {iss.title}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {iss._count.publications} ta nashr •{" "}
                    {STATUS_LABELS[iss.status] || iss.status}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/admin/jurnallar/${iss.id}`}
                    className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-navy-600 hover:text-navy-800 dark:border-slate-700 dark:text-slate-300"
                    title="Tahrirlash"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/jurnallar/${iss.slug}`}
                    target="_blank"
                    className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-navy-600 hover:text-navy-800 dark:border-slate-700 dark:text-slate-300"
                    title="Saytda ko'rish"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Publications */}
        <section className="xl:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
            <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
              So&apos;nggi qo&apos;shilgan maqola va tezislar
            </h2>
            <Link
              href="/admin/maqolalar"
              className="text-xs font-semibold text-navy-700 hover:underline dark:text-sky-400"
            >
              Barchasi →
            </Link>
          </div>

          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {recentPublications.map((pub) => (
              <div
                key={pub.id}
                className="flex items-start justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded bg-navy-50 px-2 py-0.5 font-semibold text-navy-900 dark:bg-navy-900/70 dark:text-sky-300">
                      {PUBLICATION_TYPE_SHORT[pub.type] || pub.type}
                    </span>
                    <span className="text-slate-500">
                      {pub.journalIssue.title}
                    </span>
                    <span className="text-slate-400">• {formatDateUz(pub.publishedAt)}</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-900 line-clamp-1 dark:text-white">
                    {pub.title}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Link
                    href={`/admin/maqolalar/${pub.id}`}
                    className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-navy-600 hover:text-navy-800 dark:border-slate-700 dark:text-slate-300"
                    title="Tahrirlash"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/maqola/${pub.slug}`}
                    target="_blank"
                    className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-navy-600 hover:text-navy-800 dark:border-slate-700 dark:text-slate-300"
                    title="Saytda ko'rish"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
