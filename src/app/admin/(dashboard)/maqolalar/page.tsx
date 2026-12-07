import Link from "next/link";
import { ExternalLink, Pencil, Plus, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PUBLICATION_TYPE_SHORT, STATUS_LABELS } from "@/lib/constants";
import { formatAuthorsShort } from "@/lib/utils";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";

export const dynamic = "force-dynamic";

export default async function AdminPublicationsListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; issueId?: string; type?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const issueId = params.issueId?.trim() || "";
  const type = params.type?.trim() || "";

  const [issues, publications] = await Promise.all([
    prisma.journalIssue.findMany({
      orderBy: [{ year: "desc" }, { issueNumber: "desc" }],
      select: { id: true, title: true },
    }),
    prisma.publication.findMany({
      where: {
        ...(issueId ? { journalIssueId: issueId } : {}),
        ...(type && ["MAQOLA", "TEZIS", "KONFERENSIYA"].includes(type)
          ? { type: type as "MAQOLA" | "TEZIS" | "KONFERENSIYA" }
          : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q } },
                { authors: { contains: q } },
                { doi: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: [{ createdAt: "desc" }],
      include: {
        journalIssue: { select: { id: true, title: true } },
        category: { select: { name: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Maqola va tezislarni boshqarish
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Barcha ilmiy maqolalar va konferensiya tezislari ro&apos;yxati ({publications.length} ta).
          </p>
        </div>

        <Link
          href="/admin/maqolalar/yangi"
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          <span>Yangi maqola / tezis qo&apos;shish</span>
        </Link>
      </div>

      {/* Filter Row */}
      <form
        action="/admin/maqolalar"
        method="GET"
        className="grid grid-cols-1 gap-3 sm:grid-cols-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Sarlavha, muallif, DOI..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <select
          name="issueId"
          defaultValue={issueId}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        >
          <option value="">Barcha jurnal sonlari</option>
          {issues.map((iss) => (
            <option key={iss.id} value={iss.id}>
              {iss.title}
            </option>
          ))}
        </select>

        <select
          name="type"
          defaultValue={type}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        >
          <option value="">Barcha turlar</option>
          <option value="MAQOLA">Maqola</option>
          <option value="TEZIS">Tezis</option>
          <option value="KONFERENSIYA">Konferensiya</option>
        </select>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-sky-600"
          >
            Filtrlash
          </button>
          {(q || issueId || type) && (
            <Link
              href="/admin/maqolalar"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Tozalash
            </Link>
          )}
        </div>
      </form>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Sarlavha va mualliflar</th>
                <th className="px-4 py-3.5">Turi</th>
                <th className="px-4 py-3.5">Jurnal soni / Bet</th>
                <th className="px-4 py-3.5">Ko&apos;rish / Yuklash</th>
                <th className="px-4 py-3.5">Holati</th>
                <th className="px-5 py-3.5 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {publications.map((pub) => (
                <tr
                  key={pub.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  <td className="px-5 py-4 max-w-md">
                    <div className="font-semibold text-slate-900 line-clamp-1 dark:text-white">
                      {pub.title}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                      {formatAuthorsShort(pub.authors)} • {pub.category.name}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-900 dark:bg-navy-900/60 dark:text-sky-300">
                      {PUBLICATION_TYPE_SHORT[pub.type] || pub.type}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-700 dark:text-slate-300">
                    <div>{pub.journalIssue.title}</div>
                    <div className="text-slate-400">{pub.pages}-bet</div>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-400">
                    {pub.views} / {pub.downloads}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        pub.status === "PUBLISHED"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                      }`}
                    >
                      {STATUS_LABELS[pub.status] || pub.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/maqolalar/${pub.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-navy-600 dark:border-slate-700 dark:text-slate-200"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Tahrirlash</span>
                      </Link>
                      <Link
                        href={`/maqola/${pub.slug}`}
                        target="_blank"
                        className="inline-flex items-center rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-navy-600 dark:border-slate-700 dark:text-slate-300"
                        title="Saytda ko'rish"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <DeleteEntityButton
                        endpoint={`/api/publications/${pub.id}`}
                        confirmMessage={`"${pub.title}" nashrini o'chirishni tasdiqlaysizmi?`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
