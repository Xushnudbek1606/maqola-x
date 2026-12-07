import Link from "next/link";
import { ExternalLink, FilePlus2, Pencil, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { STATUS_LABELS } from "@/lib/constants";
import { formatDateUz } from "@/lib/utils";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";

export const dynamic = "force-dynamic";

export default async function AdminIssuesListPage() {
  const issues = await prisma.journalIssue.findMany({
    orderBy: [{ year: "desc" }, { issueNumber: "desc" }, { createdAt: "desc" }],
    include: {
      _count: {
        select: { publications: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Jurnallarni boshqarish
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Barcha jurnal sonlari ro&apos;yxati, yangi son qo&apos;shish va mundarijani tartiblash.
          </p>
        </div>

        <Link
          href="/admin/jurnallar/yangi"
          className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-navy-800 dark:bg-sky-600 dark:hover:bg-sky-500"
        >
          <Plus className="h-4 w-4" />
          <span>Yangi jurnal soni qo&apos;shish</span>
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Jurnal soni</th>
                <th className="px-4 py-3.5">Yil / Tom / Son</th>
                <th className="px-4 py-3.5">Nashrlar</th>
                <th className="px-4 py-3.5">Yuklashlar</th>
                <th className="px-4 py-3.5">Holati</th>
                <th className="px-5 py-3.5 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {issues.map((iss) => (
                <tr
                  key={iss.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  <td className="px-5 py-4">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {iss.title}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      Chop etilgan: {formatDateUz(iss.publishedAt)}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {iss.year}-yil • {iss.volume}-tom, {iss.issueNumber}-son
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-md bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-900 dark:bg-navy-900/60 dark:text-sky-300">
                      {iss._count.publications} ta maqola/tezis
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-400">
                    {iss.downloads}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        iss.status === "PUBLISHED"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                      }`}
                    >
                      {STATUS_LABELS[iss.status] || iss.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/maqolalar/yangi?issueId=${iss.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                        title="Ushbu songa maqola qo'shish"
                      >
                        <FilePlus2 className="h-3.5 w-3.5" />
                        <span>+ Maqola</span>
                      </Link>
                      <Link
                        href={`/admin/jurnallar/${iss.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-navy-600 dark:border-slate-700 dark:text-slate-200"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Tahrirlash</span>
                      </Link>
                      <Link
                        href={`/jurnallar/${iss.slug}`}
                        target="_blank"
                        className="inline-flex items-center rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-navy-600 dark:border-slate-700 dark:text-slate-300"
                        title="Saytda ko'rish"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <DeleteEntityButton
                        endpoint={`/api/issues/${iss.id}`}
                        confirmMessage={`"${iss.title}" jurnal sonini va unga biriktirilgan barcha maqolalarni o'chirishni tasdiqlaysizmi?`}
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
