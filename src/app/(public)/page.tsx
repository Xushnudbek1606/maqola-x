import Link from "next/link";
import { PublicationType, PublishStatus } from "@prisma/client";
import {
  ArrowRight,
  Award,
  BookCopy,
  BookOpen,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/lib/constants";
import { formatAuthorsShort, formatDateUz } from "@/lib/utils";
import { IssueCover } from "@/components/IssueCover";
import { PublicationCard } from "@/components/PublicationCard";
import { DownloadButton } from "@/components/DownloadButton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    latestIssue,
    recentPublications,
    categories,
    issuesCount,
    articlesCount,
    thesesCount,
    pubAgg,
    issueAgg,
  ] = await Promise.all([
    prisma.journalIssue.findFirst({
      where: { status: PublishStatus.PUBLISHED },
      orderBy: [
        { year: "desc" },
        { issueNumber: "desc" },
        { publishedAt: "desc" },
      ],
      include: {
        publications: {
          where: { status: PublishStatus.PUBLISHED },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          include: { category: true },
        },
      },
    }),
    prisma.publication.findMany({
      where: { status: PublishStatus.PUBLISHED },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 6,
      include: {
        category: true,
        journalIssue: {
          select: { title: true, slug: true, year: true },
        },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            publications: { where: { status: PublishStatus.PUBLISHED } },
          },
        },
      },
    }),
    prisma.journalIssue.count({ where: { status: PublishStatus.PUBLISHED } }),
    prisma.publication.count({
      where: { status: PublishStatus.PUBLISHED, type: PublicationType.MAQOLA },
    }),
    prisma.publication.count({
      where: {
        status: PublishStatus.PUBLISHED,
        type: { in: [PublicationType.TEZIS, PublicationType.KONFERENSIYA] },
      },
    }),
    prisma.publication.aggregate({
      where: { status: PublishStatus.PUBLISHED },
      _sum: { downloads: true, views: true },
    }),
    prisma.journalIssue.aggregate({
      where: { status: PublishStatus.PUBLISHED },
      _sum: { downloads: true },
    }),
  ]);

  const totalDownloads =
    (pubAgg._sum.downloads || 0) + (issueAgg._sum.downloads || 0);

  return (
    <div>
      {/* Hero & Quick Search Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #ffffff 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
              <Award className="h-3.5 w-3.5" />
              <span>{SITE_CONFIG.issnFormatted} • Xalqaro ilmiy bazalarda indekslangan</span>
            </div>

            <h1 className="mt-5 font-serif text-3xl font-bold tracking-tight sm:text-5xl leading-tight">
              {SITE_CONFIG.name}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed">
              {SITE_CONFIG.subtitle}. Ilmiy maqolalar, konferensiya tezislari va
              akademik tadqiqotlarning ochiq elektron arxivi.
            </p>

            {/* Quick Search Form */}
            <form
              action="/qidiruv"
              method="GET"
              className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:items-center rounded-xl bg-white/10 p-2 backdrop-blur-md ring-1 ring-white/20"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="q"
                  placeholder="Maqola nomi, muallif, kalit so'z, UDK yoki DOI bo'yicha qidirish..."
                  className="w-full rounded-lg bg-white py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-bold text-navy-950 shadow-sm transition hover:bg-amber-400"
              >
                <Search className="h-4 w-4" />
                <span>Qidirish</span>
              </button>
            </form>

            {/* Quick Keyword Chips */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
              <span className="text-slate-400">Ommabop so&apos;rovlar:</span>
              {[
                "sun'iy intellekt",
                "kiberxavfsizlik",
                "yashil iqtisodiyot",
                "kompyuter lingvistikasi",
                "STEAM ta'lim",
              ].map((kw) => (
                <Link
                  key={kw}
                  href={`/qidiruv?q=${encodeURIComponent(kw)}`}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1 transition hover:border-amber-300/50 hover:bg-white/15 hover:text-white"
                >
                  {kw}
                </Link>
              ))}
            </div>
          </div>

          {/* Portal Statistics Bar */}
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2.5 text-amber-300">
                <BookCopy className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Jami jurnallar
                </span>
              </div>
              <div className="mt-2 font-serif text-3xl font-bold text-white">
                {issuesCount}
              </div>
              <div className="mt-0.5 text-xs text-slate-400">Chop etilgan sonlar</div>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2.5 text-sky-300">
                <FileText className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Jami maqolalar
                </span>
              </div>
              <div className="mt-2 font-serif text-3xl font-bold text-white">
                {articlesCount}
              </div>
              <div className="mt-0.5 text-xs text-slate-400">Taqrizdan o&apos;tgan</div>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2.5 text-emerald-300">
                <FileSpreadsheet className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Jami tezislar
                </span>
              </div>
              <div className="mt-2 font-serif text-3xl font-bold text-white">
                {thesesCount}
              </div>
              <div className="mt-0.5 text-xs text-slate-400">Ilmiy va anjuman tezislari</div>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2.5 text-purple-300">
                <Download className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Yuklab olishlar
                </span>
              </div>
              <div className="mt-2 font-serif text-3xl font-bold text-white">
                {totalDownloads}
              </div>
              <div className="mt-0.5 text-xs text-slate-400">Ochiq PDF nusxalar</div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Journal Issue Showcase */}
      {latestIssue && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-sky-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Joriy nashr</span>
              </div>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Eng so&apos;nggi chop etilgan jurnal soni
              </h2>
            </div>
            <Link
              href="/jurnallar"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-900 dark:text-sky-400 dark:hover:text-sky-300"
            >
              <span>Barcha sonlar arxivi</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Cover Column */}
              <div className="lg:col-span-4 xl:col-span-3 flex justify-center">
                <Link
                  href={`/jurnallar/${latestIssue.slug}`}
                  className="block w-60 sm:w-64 transition-transform hover:-translate-y-1"
                >
                  <IssueCover
                    title={latestIssue.title}
                    year={latestIssue.year}
                    volume={latestIssue.volume}
                    issueNumber={latestIssue.issueNumber}
                    issn={latestIssue.issn}
                    coverImage={latestIssue.coverImage}
                  />
                </Link>
              </div>

              {/* Metadata & Issue Preview Column */}
              <div className="lg:col-span-8 xl:col-span-9 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="rounded-md bg-navy-900 px-3 py-1 font-semibold text-white dark:bg-navy-700">
                      {latestIssue.volume}-tom, {latestIssue.issueNumber}-son
                    </span>
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      ISSN {latestIssue.issn}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      Chop etilgan sana: {formatDateUz(latestIssue.publishedAt)}
                    </span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      • Ichida {latestIssue.publications.length} ta ilmiy nashr
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    <Link
                      href={`/jurnallar/${latestIssue.slug}`}
                      className="hover:text-navy-800 dark:hover:text-sky-300"
                    >
                      {latestIssue.title}
                    </Link>
                  </h3>

                  {latestIssue.description && (
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                      {latestIssue.description}
                    </p>
                  )}

                  {/* Quick TOC preview */}
                  {latestIssue.publications.length > 0 && (
                    <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Ushbu sondan tanlangan maqolalar:
                      </div>
                      <ul className="mt-3 divide-y divide-slate-200/80 dark:divide-slate-800">
                        {latestIssue.publications.slice(0, 3).map((pub) => (
                          <li key={pub.id} className="py-2.5 first:pt-0 last:pb-0">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <Link
                                  href={`/maqola/${pub.slug}`}
                                  className="text-sm font-semibold text-slate-900 hover:text-navy-700 dark:text-slate-100 dark:hover:text-sky-300 line-clamp-1"
                                >
                                  {pub.title}
                                </Link>
                                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                                  {formatAuthorsShort(pub.authors)}
                                </div>
                              </div>
                              <span className="shrink-0 rounded bg-white px-2 py-0.5 text-xs font-medium text-slate-600 border border-slate-200 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300">
                                {pub.pages}-bet
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* CTA Buttons */}
                <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={`/jurnallar/${latestIssue.slug}`}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-800 dark:bg-sky-600 dark:hover:bg-sky-500"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>Jurnalni ochish ({latestIssue.publications.length} ta nashr)</span>
                  </Link>

                  {latestIssue.fullPdfUrl && (
                    <DownloadButton
                      pdfUrl={latestIssue.fullPdfUrl}
                      entityType="issue"
                      entityId={latestIssue.id}
                      label="To'liq PDF"
                      variant="outline"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Recent Articles & Theses Feed */}
      <section className="border-t border-slate-200 bg-slate-100/60 py-14 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-sky-400">
                Ilmiy nashrlar lentasi
              </div>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                So&apos;nggi maqolalar va tezislar
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/maqolalar"
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-navy-700 hover:text-navy-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Barcha maqolalar
              </Link>
              <Link
                href="/tezislar"
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-navy-700 hover:text-navy-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Barcha tezislar
              </Link>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {recentPublications.map((pub) => (
              <PublicationCard key={pub.id} publication={pub} />
            ))}
          </div>
        </div>
      </section>

      {/* Scientific Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-sky-400">
              <Layers className="h-3.5 w-3.5" />
              <span>OAK ixtisoslik sohalari</span>
            </div>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Jurnalning asosiy ilmiy yo&apos;nalishlari
            </h2>
          </div>
          <Link
            href="/talablar"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-900 dark:text-sky-400"
          >
            <span>Mualliflar uchun talablar</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/qidiruv?category=${encodeURIComponent(cat.slug)}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-navy-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-navy-600"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  {cat.code && (
                    <span className="rounded bg-navy-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-navy-800 dark:bg-navy-900/70 dark:text-sky-300">
                      Shifr: {cat.code}
                    </span>
                  )}
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {cat._count.publications} ta nashr
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-lg font-bold text-slate-900 group-hover:text-navy-800 dark:text-white dark:group-hover:text-sky-300">
                  {cat.name}
                </h3>
                {cat.description && (
                  <p className="mt-2 text-sm text-slate-600 line-clamp-2 dark:text-slate-400">
                    {cat.description}
                  </p>
                )}
              </div>

              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy-700 dark:text-sky-400">
                <span>Nashrlarni ko&apos;rish</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
