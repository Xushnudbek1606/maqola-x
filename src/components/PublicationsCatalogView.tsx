import Link from "next/link";
import { PublicationType, PublishStatus } from "@prisma/client";
import { Filter, RotateCcw, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicationCard } from "./PublicationCard";

interface PublicationsCatalogViewProps {
  basePath: "/maqolalar" | "/tezislar" | "/qidiruv";
  badgeText: string;
  heading: string;
  subheading: string;
  fixedTypes?: PublicationType[];
  searchParams: {
    q?: string;
    category?: string;
    year?: string;
    issue?: string;
    type?: string;
  };
}

export async function PublicationsCatalogView({
  basePath,
  badgeText,
  heading,
  subheading,
  fixedTypes,
  searchParams,
}: PublicationsCatalogViewProps) {
  const q = searchParams.q?.trim() || "";
  const categorySlug = searchParams.category?.trim() || "";
  const year = searchParams.year ? Number(searchParams.year) : null;
  const issueSlug = searchParams.issue?.trim() || "";
  const typeFilter = searchParams.type?.trim() || "";

  const [categories, issues] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.journalIssue.findMany({
      where: { status: PublishStatus.PUBLISHED },
      orderBy: [{ year: "desc" }, { issueNumber: "desc" }],
      select: { id: true, title: true, slug: true, year: true },
    }),
  ]);

  const years = Array.from(new Set(issues.map((i) => i.year))).sort(
    (a, b) => b - a
  );

  const selectedCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : undefined;
  const selectedIssue = issueSlug
    ? issues.find((i) => i.slug === issueSlug)
    : undefined;

  const activeTypes: PublicationType[] | undefined = fixedTypes
    ? fixedTypes
    : typeFilter && ["MAQOLA", "TEZIS", "KONFERENSIYA"].includes(typeFilter)
      ? [typeFilter as PublicationType]
      : undefined;

  const publications = await prisma.publication.findMany({
    where: {
      status: PublishStatus.PUBLISHED,
      journalIssue: {
        status: PublishStatus.PUBLISHED,
        ...(year ? { year } : {}),
        ...(selectedIssue ? { id: selectedIssue.id } : {}),
      },
      ...(activeTypes ? { type: { in: activeTypes } } : {}),
      ...(selectedCategory ? { categoryId: selectedCategory.id } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { authors: { contains: q } },
              { abstract: { contains: q } },
              { keywords: { contains: q } },
              { doi: { contains: q } },
              { udk: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: [{ publishedAt: "desc" }, { sortOrder: "asc" }],
    include: {
      category: true,
      journalIssue: {
        select: { title: true, slug: true, year: true },
      },
    },
  });

  const hasFilters = Boolean(q || categorySlug || year || issueSlug || typeFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Title */}
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-sky-400">
          {badgeText}
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-slate-900 dark:text-white">
          {heading}
        </h1>
        <p className="mt-2 max-w-3xl text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {subheading}
        </p>
      </div>

      {/* Filter Form */}
      <form
        action={basePath}
        method="GET"
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3.5">
          <Filter className="h-3.5 w-3.5" />
          <span>Qidiruv va filtrlash</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search Input */}
          <div className={fixedTypes ? "lg:col-span-4" : "lg:col-span-3"}>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Kalit so&apos;z, sarlavha, muallif yoki DOI
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                name="q"
                defaultValue={q}
                placeholder="Masalan: sun'iy intellekt..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          {/* Type Filter (only on global /qidiruv) */}
          {!fixedTypes && (
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Nashr turi
              </label>
              <select
                name="type"
                defaultValue={typeFilter}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="">Barcha turlar</option>
                <option value="MAQOLA">Ilmiy maqola</option>
                <option value="TEZIS">Tezis</option>
                <option value="KONFERENSIYA">Konferensiya</option>
              </select>
            </div>
          )}

          {/* Category Filter */}
          <div className="lg:col-span-3">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Ilmiy yo&apos;nalish
            </label>
            <select
              name="category"
              defaultValue={categorySlug}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="">Barcha yo&apos;nalishlar</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Year Filter */}
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Nashr yili
            </label>
            <select
              name="year"
              defaultValue={year ? String(year) : ""}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="">Barcha yillar</option>
              {years.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}-yil
                </option>
              ))}
            </select>
          </div>

          {/* Issue Filter */}
          <div className={fixedTypes ? "lg:col-span-3" : "lg:col-span-2"}>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Jurnal soni
            </label>
            <select
              name="issue"
              defaultValue={issueSlug}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="">Barcha sonlar</option>
              {issues.map((iss) => (
                <option key={iss.id} value={iss.slug}>
                  {iss.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Topilgan nashrlar soni:{" "}
            <strong className="text-slate-900 dark:text-white">
              {publications.length} ta
            </strong>
          </div>

          <div className="flex items-center gap-2">
            {hasFilters && (
              <Link
                href={basePath}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Tozalash</span>
              </Link>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-navy-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Filtrlash</span>
            </button>
          </div>
        </div>
      </form>

      {/* Results */}
      {publications.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-medium text-slate-600 dark:text-slate-400">
            So&apos;rovingiz bo&apos;yicha hech qanday nashr topilmadi.
          </p>
          <Link
            href={basePath}
            className="mt-3 inline-block text-sm font-semibold text-navy-700 hover:underline dark:text-sky-400"
          >
            Barcha nashrlarni ko&apos;rsatish
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {publications.map((pub) => (
            <PublicationCard key={pub.id} publication={pub} />
          ))}
        </div>
      )}
    </div>
  );
}
