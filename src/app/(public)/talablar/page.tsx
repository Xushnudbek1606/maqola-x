import Link from "next/link";
import type { Metadata } from "next";
import { PublishStatus } from "@prisma/client";
import {
  CheckCircle2,
  Clock,
  FileCheck,
  Layers,
  Mail,
  MapPin,
  Phone,
  Scale,
  Send,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ilmiy yo'nalishlar va mualliflar uchun talablar",
  description:
    "Maqola va tezislarni rasmiylashtirish qoidalari, ilmiy yo'nalishlar hamda tahririyat bilan aloqa.",
};

export default async function GuidelinesAndCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          publications: { where: { status: PublishStatus.PUBLISHED } },
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-sky-400">
          Mualliflar uchun qo&apos;llanma
        </div>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Ilmiy yo&apos;nalishlar va maqola rasmiylashtirish talablari
        </h1>
        <p className="mt-2 max-w-3xl text-sm sm:text-base text-slate-600 dark:text-slate-400">
          &ldquo;{SITE_CONFIG.name}&rdquo; ({SITE_CONFIG.issnFormatted}) tahririyati
          respublika va xorijiy tadqiqotchilarning original ilmiy maqolalari hamda
          anjuman tezislarini qabul qiladi.
        </p>
      </div>

      {/* Scientific Directions */}
      <section>
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-navy-700 dark:text-sky-400" />
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
            1. Qabul qilinadigan ilmiy yo&apos;nalishlar
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/qidiruv?category=${encodeURIComponent(cat.slug)}`}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-navy-500 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between text-xs">
                {cat.code && (
                  <span className="rounded bg-navy-100 px-2.5 py-0.5 font-mono font-semibold text-navy-900 dark:bg-navy-900/70 dark:text-sky-300">
                    OAK shifri: {cat.code}
                  </span>
                )}
                <span className="text-slate-500 dark:text-slate-400">
                  {cat._count.publications} ta nashr
                </span>
              </div>
              <h3 className="mt-2.5 font-serif text-lg font-bold text-slate-900 dark:text-white">
                {cat.name}
              </h3>
              {cat.description && (
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {cat.description}
                </p>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Formatting & IMRAD Guidelines */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <FileCheck className="h-5 w-5 text-navy-700 dark:text-sky-400" />
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              2. Texnik rasmiylashtirish me&apos;yorlari
            </h2>
          </div>

          <ul className="mt-5 space-y-3 text-sm text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <strong>Matn muharriri va shrift:</strong> Microsoft Word (.doc/.docx),
                Times New Roman shrifti, 14 kegl, qatorlararo interval — 1,5.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <strong>Sahifa hoshiyalari:</strong> chapdan — 3 sm, yuqori va
                pastdan — 2 sm, o&apos;ngdan — 1,5 sm; xatboshi — 1,25 sm.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <strong>Hajm talabi:</strong> Ilmiy maqolalar uchun 6–14 bet,
                konferensiya va ilmiy tezislar uchun 3–5 bet.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <strong>Majburiy rekvizitlar:</strong> UDK raqami, maqola sarlavhasi,
                mualliflarning to&apos;liq F.I.Sh., ilmiy darajasi, ish joyi (OTM/ITI),
                annotatsiya (100–200 so&apos;z) va kalit so&apos;zlar (6–10 ta).
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <strong>Adabiyotlar ro&apos;yxati:</strong> Matn ichida kvadrat
                qavslarda `[1, 15-b.]` ko&apos;rinishida beriladi va maqola yakunida
                GOST yoki APA standartida keltiriladi.
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <Scale className="h-5 w-5 text-navy-700 dark:text-sky-400" />
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              3. IMRAD tuzilmasi va antiplagiat talabi
            </h2>
          </div>

          <div className="mt-5 space-y-4 text-sm text-slate-700 dark:text-slate-300">
            <p>
              Xalqaro ilmiy standartlarga muvofiq barcha ilmiy maqolalar mantiqan{" "}
              <strong>IMRAD</strong> tuzilmasida yozilishi tavsiya etiladi:
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="font-bold text-navy-900 dark:text-sky-300">
                  1. Kirish (Introduction)
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Mavzuning dolzarbligi, o&apos;rganilganlik darajasi va tadqiqot maqsadi.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="font-bold text-navy-900 dark:text-sky-300">
                  2. Usullar (Methods)
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Qo&apos;llanilgan ilmiy metodologiya, ma&apos;lumotlar bazasi va modellar.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="font-bold text-navy-900 dark:text-sky-300">
                  3. Natijalar (Results)
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Tajriba ko&apos;rsatkichlari, jadvallar, diagrammalar va qiyosiy tahlil.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="font-bold text-navy-900 dark:text-sky-300">
                  4. Muhokama va Xulosa
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Ilmiy yangilik, amaliy ahamiyat va kelgusidagi tavsiyalar.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
              <strong>Originallik ko&apos;rsatkichi:</strong> Taqdim etilgan qo&apos;lyozmalar
              antiplagiat tizimida tekshiriladi. Matnning o&apos;ziga xosligi kamida{" "}
              <strong>75%</strong> bo&apos;lishi va ilgari boshqa nashrlarda chop
              etilmagan bo&apos;lishi shart.
            </div>
          </div>
        </div>
      </section>

      {/* Submission & Editorial Contact */}
      <section
        id="maqola-yuborish"
        className="rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-6 sm:p-10 text-white shadow-md"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-400/30 px-3 py-1 text-xs font-semibold text-amber-300">
              <Clock className="h-3.5 w-3.5" />
              <span>Taqriz muddati: 5–7 ish kuni • Har bir maqolaga DOI biriktiriladi</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Maqola va tezislarni tahririyatga yuborish
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Tayyorlangan ilmiy maqola yoki konferensiya tezisini elektron pochta
              yoki rasmiy Telegram manzilimiz orqali yuborishingiz mumkin. Taqrizdan
              muvaffaqiyatli o&apos;tgan ishlar navbatdagi jurnal soniga kiritiladi va
              mualliflarga rasmiy elektron sertifikat taqdim etiladi.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm space-y-3.5 text-sm">
            <h3 className="font-serif text-lg font-bold text-white">
              Tahririyat rekvizitlari
            </h3>
            <div className="flex items-center gap-3 text-slate-200">
              <Mail className="h-4 w-4 shrink-0 text-amber-400" />
              <span>{SITE_CONFIG.email}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-200">
              <Send className="h-4 w-4 shrink-0 text-amber-400" />
              <span>Telegram: {SITE_CONFIG.telegram}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-200">
              <Phone className="h-4 w-4 shrink-0 text-amber-400" />
              <span>{SITE_CONFIG.phone}</span>
            </div>
            <div className="flex items-start gap-3 text-slate-200">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>{SITE_CONFIG.address}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
