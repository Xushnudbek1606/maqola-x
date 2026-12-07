import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-amber-400 shadow">
        <BookOpen className="h-7 w-7" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-widest text-navy-700 dark:text-sky-400">
        404 xatolik
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-slate-900 dark:text-white">
        Sahifa topilmadi
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
        Siz qidirayotgan jurnal soni yoki maqola manzili o&apos;zgargan bo&apos;lishi mumkin.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 dark:bg-sky-600"
        >
          Bosh sahifaga qaytish
        </Link>
        <Link
          href="/jurnallar"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-navy-700 dark:border-slate-700 dark:text-slate-200"
        >
          Jurnallar arxivi
        </Link>
      </div>
    </div>
  );
}
