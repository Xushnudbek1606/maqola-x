"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  FileUp,
  ImagePlus,
  Pencil,
  Plus,
  Save,
} from "lucide-react";
import { SITE_CONFIG, PUBLICATION_TYPE_SHORT } from "@/lib/constants";
import { slugify } from "@/lib/utils";

interface IssuePublicationItem {
  id: string;
  title: string;
  slug: string;
  type: string;
  pages: string;
  sortOrder: number;
  category: { name: string };
}

interface IssueFormProps {
  mode: "create" | "edit";
  initialData?: {
    id: string;
    title: string;
    slug: string;
    year: number;
    volume: number;
    issueNumber: number;
    issn: string;
    description: string | null;
    coverImage: string | null;
    fullPdfUrl: string | null;
    publishedAt: string;
    status: string;
    publications?: IssuePublicationItem[];
  };
}

export function IssueForm({ mode, initialData }: IssueFormProps) {
  const router = useRouter();
  const currentYear = new Date().getFullYear();

  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    Boolean(initialData?.slug)
  );
  const [year, setYear] = useState(initialData?.year || currentYear);
  const [volume, setVolume] = useState(initialData?.volume || 4);
  const [issueNumber, setIssueNumber] = useState(initialData?.issueNumber || 3);
  const [issn, setIssn] = useState(initialData?.issn || SITE_CONFIG.issn);
  const [description, setDescription] = useState(initialData?.description || "");
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || "");
  const [fullPdfUrl, setFullPdfUrl] = useState(initialData?.fullPdfUrl || "");
  const [publishedAt, setPublishedAt] = useState(
    initialData?.publishedAt
      ? initialData.publishedAt.slice(0, 10)
      : new Date().toISOString().slice(0, 10)
  );
  const [status, setStatus] = useState(initialData?.status || "PUBLISHED");

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [publications, setPublications] = useState<IssuePublicationItem[]>(
    initialData?.publications || []
  );
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderSaved, setOrderSaved] = useState(false);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(slugify(val));
    }
  };

  const handleFileUpload = async (
    file: File | undefined,
    folder: "covers" | "pdfs"
  ) => {
    if (!file) return;
    setError("");
    if (folder === "covers") setUploadingCover(true);
    else setUploadingPdf(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Fayl yuklashda xatolik.");
      } else if (folder === "covers") {
        setCoverImage(data.url);
      } else {
        setFullPdfUrl(data.url);
      }
    } catch {
      setError("Faylni serverga uzatishda xatolik yuz berdi.");
    } finally {
      if (folder === "covers") setUploadingCover(false);
      else setUploadingPdf(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSaving(true);

    try {
      const url =
        mode === "create" ? "/api/issues" : `/api/issues/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          year: Number(year),
          volume: Number(volume),
          issueNumber: Number(issueNumber),
          issn,
          description,
          coverImage: coverImage || null,
          fullPdfUrl: fullPdfUrl || null,
          publishedAt,
          status,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Saqlashda xatolik yuz berdi.");
        setSaving(false);
        return;
      }

      if (mode === "create") {
        router.push(`/admin/jurnallar/${data.id}`);
        router.refresh();
      } else {
        setSuccessMsg("Jurnal soni ma'lumotlari muvaffaqiyatli saqlandi!");
        router.refresh();
        setSaving(false);
      }
    } catch {
      setError("Server xatoligi yuz berdi.");
      setSaving(false);
    }
  };

  const movePublication = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= publications.length || !initialData?.id) return;

    const updated = [...publications];
    const [moved] = updated.splice(index, 1);
    updated.splice(target, 0, moved);
    setPublications(updated);

    setSavingOrder(true);
    setOrderSaved(false);
    try {
      const res = await fetch(`/api/issues/${initialData.id}/reorder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: updated.map((p) => p.id) }),
      });
      if (res.ok) {
        setOrderSaved(true);
        setTimeout(() => setOrderSaved(false), 2000);
      }
    } finally {
      setSavingOrder(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/jurnallar"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-800 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Jurnallar ro&apos;yxatiga qaytish</span>
        </Link>
        <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {mode === "create"
            ? "Yangi jurnal sonini yaratish"
            : `Jurnal sonini tahrirlash: ${initialData?.title}`}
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

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Jurnal soni sarlavhasi *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Masalan: 2026-yil, 3-son (14)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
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
              placeholder="2026-yil-3-son-14"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nashr yili *
            </label>
            <input
              type="number"
              required
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tom (Volume) *
            </label>
            <input
              type="number"
              required
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Son raqami (Issue) *
            </label>
            <input
              type="number"
              required
              value={issueNumber}
              onChange={(e) => setIssueNumber(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              ISSN raqami
            </label>
            <input
              type="text"
              value={issn}
              onChange={(e) => setIssn(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
              Nashr holati
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="PUBLISHED">Chop etilgan (Saytda ko&apos;rinadi)</option>
              <option value="DRAFT">Qoralama (Yashirin)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Jurnal soni haqida qisqa tavsif
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ushbu sonda qamrab olingan asosiy mavzular va ilmiy yo'nalishlar haqida ma'lumot..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        {/* File Uploads: Cover Image & Full Issue PDF */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 border-t border-slate-100 pt-5 dark:border-slate-800">
          {/* Cover Image */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Muqova rasmi (JPG, PNG, WEBP, SVG)
              </span>
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-navy-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-900">
                <ImagePlus className="h-3.5 w-3.5" />
                <span>{uploadingCover ? "Yuklanmoqda..." : "Rasm tanlash"}</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.svg"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files?.[0], "covers")}
                />
              </label>
            </div>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="/uploads/covers/... (ixtiyoriy — bo'sh qolsa avtomatik muqova chiqadi)"
              className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
            {coverImage && (
              <div className="mt-3 flex items-center gap-3">
                <img
                  src={coverImage}
                  alt="Muqova"
                  className="h-20 w-14 rounded border object-cover"
                />
                <span className="text-xs text-emerald-700 dark:text-emerald-400">
                  Muqova biriktirildi
                </span>
              </div>
            )}
          </div>

          {/* Full PDF */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                To&apos;liq jurnal PDF fayli
              </span>
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800">
                <FileUp className="h-3.5 w-3.5" />
                <span>{uploadingPdf ? "Yuklanmoqda..." : "PDF yuklash"}</span>
                <input
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files?.[0], "pdfs")}
                />
              </label>
            </div>
            <input
              type="text"
              value={fullPdfUrl}
              onChange={(e) => setFullPdfUrl(e.target.value)}
              placeholder="/uploads/pdfs/..."
              className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
            {fullPdfUrl && (
              <a
                href={fullPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-block text-xs font-semibold text-navy-700 hover:underline dark:text-sky-400"
              >
                Yuklangan PDF faylni tekshirish →
              </a>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <Link
            href="/admin/jurnallar"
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
                  ? "Jurnal sonini yaratish"
                  : "O'zgarishlarni saqlash"}
            </span>
          </button>
        </div>
      </form>

      {/* Issue Publications List & Sorting (only in Edit mode) */}
      {mode === "edit" && initialData && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                Ushbu sondagi maqolalar mundarijasi ({publications.length} ta)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Yuqoriga / pastga tugmalari orqali maqolalarning mundarijadagi ketma-ketligini tartiblang.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {savingOrder && (
                <span className="text-xs text-slate-500">Saqlanmoqda...</span>
              )}
              {orderSaved && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <Check className="h-3.5 w-3.5" /> Tartib saqlandi
                </span>
              )}
              <Link
                href={`/admin/maqolalar/yangi?issueId=${initialData.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                <span>Ushbu songa maqola qo&apos;shish</span>
              </Link>
            </div>
          </div>

          {publications.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-800">
              Ushbu jurnal sonida hali maqolalar yo&apos;q. Yuqoridagi &ldquo;Ushbu songa maqola
              qo&apos;shish&rdquo; tugmasini bosing.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {publications.map((pub, idx) => (
                <div
                  key={pub.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded bg-navy-50 px-2 py-0.5 font-semibold text-navy-900 dark:bg-navy-900/60 dark:text-sky-300">
                          {PUBLICATION_TYPE_SHORT[pub.type] || pub.type}
                        </span>
                        <span className="text-slate-500">{pub.pages}-bet</span>
                        <span className="text-slate-400">• {pub.category.name}</span>
                      </div>
                      <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        {pub.title}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => movePublication(idx, -1)}
                      title="Yuqoriga surish"
                      className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-navy-600 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === publications.length - 1}
                      onClick={() => movePublication(idx, 1)}
                      title="Pastga surish"
                      className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-navy-600 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <Link
                      href={`/admin/maqolalar/${pub.id}`}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-navy-600 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Tahrirlash</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
