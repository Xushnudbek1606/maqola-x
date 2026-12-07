"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileUp, Save } from "lucide-react";
import { slugify } from "@/lib/utils";

interface IssueOption {
  id: string;
  title: string;
  year: number;
}

interface CategoryOption {
  id: string;
  name: string;
  code: string | null;
}

interface PublicationFormProps {
  mode: "create" | "edit";
  issues: IssueOption[];
  categories: CategoryOption[];
  defaultIssueId?: string;
  initialData?: {
    id: string;
    title: string;
    slug: string;
    type: string;
    journalIssueId: string;
    categoryId: string;
    authors: string;
    pages: string;
    sortOrder: number;
    udk: string | null;
    doi: string | null;
    abstract: string;
    keywords: string;
    content: string | null;
    pdfUrl: string | null;
    status: string;
    publishedAt: string;
  };
}

export function PublicationForm({
  mode,
  issues,
  categories,
  defaultIssueId,
  initialData,
}: PublicationFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    Boolean(initialData?.slug)
  );
  const [type, setType] = useState(initialData?.type || "MAQOLA");
  const [journalIssueId, setJournalIssueId] = useState(
    initialData?.journalIssueId || defaultIssueId || issues[0]?.id || ""
  );
  const [categoryId, setCategoryId] = useState(
    initialData?.categoryId || categories[0]?.id || ""
  );
  const [authors, setAuthors] = useState(initialData?.authors || "");
  const [pages, setPages] = useState(initialData?.pages || "5–12");
  const [sortOrder, setSortOrder] = useState(initialData?.sortOrder || 1);
  const [udk, setUdk] = useState(initialData?.udk || "");
  const [doi, setDoi] = useState(initialData?.doi || "");
  const [abstract, setAbstract] = useState(initialData?.abstract || "");
  const [keywords, setKeywords] = useState(initialData?.keywords || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [pdfUrl, setPdfUrl] = useState(initialData?.pdfUrl || "");
  const [status, setStatus] = useState(initialData?.status || "PUBLISHED");
  const [publishedAt, setPublishedAt] = useState(
    initialData?.publishedAt
      ? initialData.publishedAt.slice(0, 10)
      : new Date().toISOString().slice(0, 10)
  );

  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(slugify(val));
    }
  };

  const handlePdfUpload = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setUploadingPdf(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "pdfs");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "PDF yuklashda xatolik.");
      } else {
        setPdfUrl(data.url);
      }
    } catch {
      setError("PDF yuklashda server bilan bog'lanish xatoligi.");
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSaving(true);

    try {
      const url =
        mode === "create"
          ? "/api/publications"
          : `/api/publications/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          type,
          journalIssueId,
          categoryId,
          authors,
          pages,
          sortOrder: Number(sortOrder),
          udk: udk || null,
          doi: doi || null,
          abstract,
          keywords,
          content: content || null,
          pdfUrl: pdfUrl || null,
          status,
          publishedAt,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Nashrni saqlashda xatolik yuz berdi.");
        setSaving(false);
        return;
      }

      if (mode === "create") {
        router.push("/admin/maqolalar");
        router.refresh();
      } else {
        setSuccessMsg("Maqola/tezis ma'lumotlari muvaffaqiyatli yangilandi!");
        router.refresh();
        setSaving(false);
      }
    } catch {
      setError("Server bilan bog'lanishda xatolik yuz berdi.");
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/maqolalar"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-800 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Maqola va tezislar ro&apos;yxatiga qaytish</span>
        </Link>
        <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {mode === "create"
            ? "Yangi maqola yoki tezis qo'shish"
            : "Nashr ma'lumotlarini tahrirlash"}
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6 dark:border-slate-800 dark:bg-slate-900"
      >
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            {successMsg}
          </div>
        )}

        {/* Title & Slug */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
          <div className="sm:col-span-8">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Maqola / tezis sarlavhasi *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Ilmiy maqolaning to'liq sarlavhasini kiriting..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              URL manzil (Slug)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugManuallyEdited(true);
              }}
              placeholder="maqola-url-manzili"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        {/* Type, Issue Dropdown, Category Dropdown */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nashr turi *
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="MAQOLA">Maqola (Ilmiy maqola)</option>
              <option value="TEZIS">Tezis (Ilmiy tezis)</option>
              <option value="KONFERENSIYA">Konferensiya tezisi</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tegishli jurnal soni *
            </label>
            <select
              required
              value={journalIssueId}
              onChange={(e) => setJournalIssueId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {issues.map((iss) => (
                <option key={iss.id} value={iss.id}>
                  {iss.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Ilmiy yo&apos;nalish *
            </label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.code ? `${cat.code} — ` : ""}
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Authors */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Mualliflar (F.I.Sh. va ish joyi / OTM nomi) *
          </label>
          <textarea
            rows={2}
            required
            value={authors}
            onChange={(e) => setAuthors(e.target.value)}
            placeholder="Masalan: Karimov Anvar Rustamovich — TATU dotsenti, PhD; Alimova Zilola — O'zMU doktoranti"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Bir nechta muallifni nuqtali vergul (;) yoki yangi qator bilan ajrating. Ism va
            tashkilot orasiga tire (—) qo&apos;ysangiz, sahifada chiroyli ajratib ko&apos;rsatiladi.
          </p>
        </div>

        {/* Pages, SortOrder, UDK, DOI */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Bet raqamlari *
            </label>
            <input
              type="text"
              required
              value={pages}
              onChange={(e) => setPages(e.target.value)}
              placeholder="15–22"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Mundarija tartibi
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              UDK raqami
            </label>
            <input
              type="text"
              value={udk}
              onChange={(e) => setUdk(e.target.value)}
              placeholder="004.85:519.6"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              DOI raqami
            </label>
            <input
              type="text"
              value={doi}
              onChange={(e) => setDoi(e.target.value)}
              placeholder="10.5281/ilm-fan.2026.3.01"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        {/* Abstract & Keywords */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Annotatsiya *
          </label>
          <textarea
            rows={4}
            required
            value={abstract}
            onChange={(e) => setAbstract(e.target.value)}
            placeholder="Maqolaning maqsadi, qo'llanilgan usullar va erishilgan ilmiy natijalar qisqacha mazmuni..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Kalit so&apos;zlar (vergul bilan ajratib yozing)
          </label>
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="sun'iy intellekt, raqamli iqtisodiyot, algoritm, modellashtirish"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        {/* Optional Full Text */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Maqolaning to&apos;liq matni (ixtiyoriy)
          </label>
          <textarea
            rows={7}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="1. Kirish...&#10;&#10;2. Tadqiqot metodologiyasi...&#10;&#10;Xulosa..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        {/* PDF Upload + Status + Date */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Alohida maqola PDF fayli
              </span>
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800">
                <FileUp className="h-3.5 w-3.5" />
                <span>{uploadingPdf ? "Yuklanmoqda..." : "PDF tanlash"}</span>
                <input
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => handlePdfUpload(e.target.files?.[0])}
                />
              </label>
            </div>
            <input
              type="text"
              value={pdfUrl}
              onChange={(e) => setPdfUrl(e.target.value)}
              placeholder="/uploads/pdfs/..."
              className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Chop etilgan sana
            </label>
            <input
              type="date"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Holati
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="PUBLISHED">Chop etilgan</option>
              <option value="DRAFT">Qoralama</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <Link
            href="/admin/maqolalar"
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
          >
            Bekor qilish
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-6 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-navy-800 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Save className="h-4 w-4" />
            <span>
              {saving
                ? "Saqlanmoqda..."
                : mode === "create"
                  ? "Maqolani saqlash"
                  : "O'zgarishlarni saqlash"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
