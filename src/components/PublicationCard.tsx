import Link from "next/link";
import {
  ArrowUpRight,
  BookMarked,
  Download,
  Eye,
  FileText,
  Users,
} from "lucide-react";
import { PUBLICATION_TYPE_SHORT } from "@/lib/constants";
import { formatAuthorsShort, parseKeywords } from "@/lib/utils";
import { DownloadButton } from "./DownloadButton";

interface PublicationCardProps {
  publication: {
    id: string;
    title: string;
    slug: string;
    type: string;
    authors: string;
    abstract: string;
    keywords: string;
    pdfUrl: string | null;
    pages: string;
    doi: string | null;
    udk?: string | null;
    views: number;
    downloads: number;
    category: {
      name: string;
      slug: string;
    };
    journalIssue?: {
      title: string;
      slug: string;
      year: number;
    };
  };
  showAbstract?: boolean;
}

export function PublicationCard({
  publication,
  showAbstract = true,
}: PublicationCardProps) {
  const typeBadgeStyles =
    publication.type === "MAQOLA"
      ? "bg-navy-100 text-navy-900 border-navy-200 dark:bg-navy-900/70 dark:text-sky-200 dark:border-navy-700"
      : publication.type === "TEZIS"
        ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
        : "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800";

  const keywords = parseKeywords(publication.keywords).slice(0, 4);

  return (
    <article className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-navy-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-navy-600">
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-semibold ${typeBadgeStyles}`}
          >
            {PUBLICATION_TYPE_SHORT[publication.type] || publication.type}
          </span>
          <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {publication.category.name}
          </span>
          {publication.pages && (
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {publication.pages}-bet
            </span>
          )}
        </div>

        {publication.journalIssue && (
          <Link
            href={`/jurnallar/${publication.journalIssue.slug}`}
            className="inline-flex items-center gap-1 font-medium text-navy-700 hover:underline dark:text-sky-300"
          >
            <BookMarked className="h-3.5 w-3.5" />
            <span>{publication.journalIssue.title}</span>
          </Link>
        )}
      </div>

      {/* Title */}
      <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-slate-900 group-hover:text-navy-800 dark:text-white dark:group-hover:text-sky-300">
        <Link href={`/maqola/${publication.slug}`}>{publication.title}</Link>
      </h3>

      {/* Authors */}
      <div className="mt-2 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
        <Users className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <span className="line-clamp-2">{formatAuthorsShort(publication.authors)}</span>
      </div>

      {/* Abstract snippet */}
      {showAbstract && publication.abstract && (
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 line-clamp-3 dark:text-slate-400">
          {publication.abstract}
        </p>
      )}

      {/* Keywords */}
      {keywords.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {keywords.map((kw) => (
            <Link
              key={kw}
              href={`/qidiruv?q=${encodeURIComponent(kw)}`}
              className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 transition hover:bg-navy-100 hover:text-navy-900 dark:bg-slate-800/90 dark:text-slate-400 dark:hover:bg-navy-800 dark:hover:text-white"
            >
              #{kw}
            </Link>
          ))}
        </div>
      )}

      {/* Footer Actions & Stats */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-3.5 text-xs text-slate-500 dark:text-slate-400">
          {publication.doi && (
            <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
              DOI: {publication.doi}
            </span>
          )}
          <span className="inline-flex items-center gap-1" title="Ko'rishlar soni">
            <Eye className="h-3.5 w-3.5" />
            {publication.views}
          </span>
          <span
            className="inline-flex items-center gap-1"
            title="PDF yuklab olishlar"
          >
            <Download className="h-3.5 w-3.5" />
            {publication.downloads}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/maqola/${publication.slug}`}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-navy-600 hover:text-navy-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-400"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Sahifasini ochish</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          {publication.pdfUrl && (
            <DownloadButton
              pdfUrl={publication.pdfUrl}
              entityType="publication"
              entityId={publication.id}
              label="PDF"
              variant="compact"
            />
          )}
        </div>
      </div>
    </article>
  );
}
