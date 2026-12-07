import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PublishStatus } from "@prisma/client";
import {
  BookMarked,
  Building2,
  Calendar,
  ChevronRight,
  FileText,
  Hash,
  Layers,
  Tag,
  UserCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PUBLICATION_TYPE_LABELS, SITE_CONFIG } from "@/lib/constants";
import {
  formatDateUz,
  generateApaCitation,
  generateBibtexCitation,
  generateGostCitation,
  parseAuthors,
  parseKeywords,
} from "@/lib/utils";
import { IssueCover } from "@/components/IssueCover";
import { PublicationStatsBar } from "@/components/PublicationStatsBar";
import { PdfViewerSection } from "@/components/PdfViewerSection";
import { CitationBox } from "@/components/CitationBox";
import { PublicationCard } from "@/components/PublicationCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pub = await prisma.publication.findUnique({
    where: { slug },
    include: { journalIssue: true },
  });
  if (!pub) return { title: "Maqola topilmadi" };

  return {
    title: pub.title,
    description: pub.abstract.slice(0, 180),
  };
}

export default async function SinglePublicationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const pub = await prisma.publication.findUnique({
    where: { slug },
    include: {
      journalIssue: true,
      category: true,
    },
  });

  if (!pub || pub.status !== PublishStatus.PUBLISHED) {
    notFound();
  }

  const relatedPublications = await prisma.publication.findMany({
    where: {
      status: PublishStatus.PUBLISHED,
      id: { not: pub.id },
      OR: [
        { categoryId: pub.categoryId },
        { journalIssueId: pub.journalIssueId },
      ],
    },
    take: 2,
    orderBy: { views: "desc" },
    include: {
      category: true,
      journalIssue: { select: { title: true, slug: true, year: true } },
    },
  });

  const authors = parseAuthors(pub.authors);
  const keywords = parseKeywords(pub.keywords);
  const pageUrl = `${SITE_CONFIG.domain}/maqola/${pub.slug}`;

  const citationInput = {
    title: pub.title,
    authors: pub.authors,
    year: pub.journalIssue.year,
    volume: pub.journalIssue.volume,
    issueNumber: pub.journalIssue.issueNumber,
    pages: pub.pages,
    doi: pub.doi,
    url: `https://${pageUrl}`,
  };

  const apa = generateApaCitation(citationInput);
  const gost = generateGostCitation(citationInput);
  const bibtex = generateBibtexCitation({ ...citationInput, slug: pub.slug });

  const typeBadgeStyles =
    pub.type === "MAQOLA"
      ? "bg-navy-100 text-navy-900 border-navy-200 dark:bg-navy-900/70 dark:text-sky-200 dark:border-navy-700"
      : pub.type === "TEZIS"
        ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
        : "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb: Bosh sahifa > Jurnallar > [Jurnal soni] > [Maqola] */}
      <nav
        aria-label="Yo'l ko'rsatkich"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
      >
        <Link href="/" className="hover:text-navy-800 dark:hover:text-white">
          Bosh sahifa
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <Link
          href="/jurnallar"
          className="hover:text-navy-800 dark:hover:text-white"
        >
          Jurnallar
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <Link
          href={`/jurnallar/${pub.journalIssue.slug}`}
          className="hover:text-navy-800 dark:hover:text-white"
        >
          {pub.journalIssue.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <span className="text-slate-900 dark:text-slate-200 font-semibold line-clamp-1 max-w-xs sm:max-w-md">
          {pub.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left / Main Scholarly Content Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Article Header Block */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`rounded-md border px-2.5 py-1 font-semibold ${typeBadgeStyles}`}
              >
                {PUBLICATION_TYPE_LABELS[pub.type] || pub.type}
              </span>
              <Link
                href={`/qidiruv?category=${encodeURIComponent(pub.category.slug)}`}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700 transition hover:bg-navy-100 hover:text-navy-900 dark:bg-slate-800 dark:text-slate-200"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{pub.category.name}</span>
              </Link>
              <span className="rounded-md bg-amber-50 px-2.5 py-1 font-semibold text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60">
                Open Access
              </span>
            </div>

            <h1 className="mt-4 font-serif text-2xl sm:text-3xl font-bold leading-snug text-slate-900 dark:text-white">
              {pub.title}
            </h1>

            {/* Authors & Affiliations */}
            <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Mualliflar va tashkilotlar
              </div>
              <div className="mt-3 space-y-2.5">
                {authors.map((author, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-navy-700 dark:text-sky-400" />
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {author.name}
                      </div>
                      {author.affiliation && (
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{author.affiliation}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Annotatsiya */}
            <div className="mt-6 border-t border-slate-100 pt-6 dark:border-slate-800">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                Annotatsiya
              </h2>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {pub.abstract}
              </p>
            </div>

            {/* Kalit so'zlar */}
            {keywords.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Tag className="h-3.5 w-3.5" />
                  <span>Kalit so&apos;zlar (o&apos;xshash maqolalarni qidirish uchun bosing)</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {keywords.map((kw) => (
                    <Link
                      key={kw}
                      href={`/qidiruv?q=${encodeURIComponent(kw)}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-navy-600 hover:bg-navy-50 hover:text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-400"
                    >
                      {kw}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Full Text Section (if present) */}
          {pub.content && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3.5 dark:border-slate-800">
                <FileText className="h-5 w-5 text-navy-700 dark:text-sky-400" />
                <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                  Maqolaning to&apos;liq matni
                </h2>
              </div>
              <div className="mt-5 space-y-4 text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-200">
                {pub.content.split(/\n\n+/).map((block, i) => {
                  const trimmed = block.trim();
                  if (!trimmed) return null;
                  const lines = trimmed.split("\n");
                  const firstLine = lines[0].trim();
                  const isSectionTitle =
                    lines.length > 1 &&
                    firstLine.length < 90 &&
                    (/^\d+\./.test(firstLine) ||
                      firstLine.startsWith("Xulosa") ||
                      firstLine.startsWith("Foydalanilgan"));

                  if (isSectionTitle) {
                    return (
                      <div key={i} className="pt-2">
                        <h3 className="font-serif text-base sm:text-lg font-bold text-navy-950 dark:text-sky-200">
                          {firstLine}
                        </h3>
                        <p className="mt-2 whitespace-pre-line leading-relaxed">
                          {lines.slice(1).join("\n")}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <p key={i} className="whitespace-pre-line leading-relaxed">
                      {trimmed}
                    </p>
                  );
                })}
              </div>
            </section>
          )}

          {/* Embedded PDF Viewer */}
          {pub.pdfUrl && (
            <PdfViewerSection
              pdfUrl={pub.pdfUrl}
              entityType="publication"
              entityId={pub.id}
              title={pub.title}
              defaultOpen={true}
              downloadLabel="PDF yuklab olish"
            />
          )}

          {/* Citation Block (APA / GOST / BibTeX) */}
          <CitationBox
            apa={apa}
            gost={gost}
            bibtex={bibtex}
            slug={pub.slug}
          />
        </div>

        {/* Right Sidebar: Issue Link, Metadata & Stats */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Stats & Primary PDF Download */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Ko&apos;rsatkichlar va fayl
            </h2>
            <PublicationStatsBar
              publicationId={pub.id}
              initialViews={pub.views}
              initialDownloads={pub.downloads}
              pdfUrl={pub.pdfUrl}
            />
          </div>

          {/* Bibliographic Metadata Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Bibliografik rekvizitlar
            </h2>

            <dl className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
              <div className="py-2.5 first:pt-0">
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  Chop etilgan jurnal soni
                </dt>
                <dd className="mt-0.5 font-semibold text-navy-800 dark:text-sky-300">
                  <Link
                    href={`/jurnallar/${pub.journalIssue.slug}`}
                    className="inline-flex items-center gap-1.5 hover:underline"
                  >
                    <BookMarked className="h-4 w-4 shrink-0" />
                    <span>{pub.journalIssue.title}</span>
                  </Link>
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  Bet raqamlari
                </dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {pub.pages}-betlar
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  Chop etilgan sana
                </dt>
                <dd className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {formatDateUz(pub.publishedAt)}
                </dd>
              </div>

              {pub.udk && (
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    UDK raqami
                  </dt>
                  <dd className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                    {pub.udk}
                  </dd>
                </div>
              )}

              {pub.doi && (
                <div className="py-2.5">
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Raqamli identifikator (DOI)
                  </dt>
                  <dd className="mt-1 inline-flex items-center gap-1 rounded bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-navy-900 dark:bg-slate-800 dark:text-sky-300">
                    <Hash className="h-3.5 w-3.5" />
                    <span>{pub.doi}</span>
                  </dd>
                </div>
              )}

              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  Jurnal ISSN
                </dt>
                <dd className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {pub.journalIssue.issn}
                </dd>
              </div>
            </dl>
          </div>

          {/* Parent Journal Issue Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Ushbu maqola kiritilgan son
            </h2>

            <Link
              href={`/jurnallar/${pub.journalIssue.slug}`}
              className="mt-4 flex items-center gap-4 group"
            >
              <div className="w-24 shrink-0">
                <IssueCover
                  title={pub.journalIssue.title}
                  year={pub.journalIssue.year}
                  volume={pub.journalIssue.volume}
                  issueNumber={pub.journalIssue.issueNumber}
                  issn={pub.journalIssue.issn}
                  coverImage={pub.journalIssue.coverImage}
                />
              </div>
              <div>
                <div className="text-xs font-semibold text-navy-700 dark:text-sky-400">
                  {pub.journalIssue.volume}-tom, {pub.journalIssue.issueNumber}-son
                </div>
                <div className="mt-1 font-serif text-base font-bold text-slate-900 group-hover:text-navy-800 dark:text-white dark:group-hover:text-sky-300">
                  {pub.journalIssue.title}
                </div>
                <div className="mt-2 inline-flex items-center text-xs font-semibold text-navy-700 group-hover:underline dark:text-sky-400">
                  Son mundarijasiga qaytish →
                </div>
              </div>
            </Link>
          </div>
        </aside>
      </div>

      {/* Similar Publications */}
      {relatedPublications.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-10 dark:border-slate-800">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
            Mavzuga yaqin ilmiy nashrlar
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {relatedPublications.map((rel) => (
              <PublicationCard
                key={rel.id}
                publication={rel}
                showAbstract={false}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
