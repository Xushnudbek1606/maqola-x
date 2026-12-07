"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  code: string | null;
  description: string | null;
  _count: { publications: number };
}

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: CategoryItem[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const resetForm = () => {
    setName("");
    setCode("");
    setDescription("");
    setEditingId(null);
    setError("");
  };

  const startEdit = (cat: CategoryItem) => {
    setEditingId(cat.id);
    setName(cat.name);
    setCode(cat.code || "");
    setDescription(cat.description || "");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = editingId ? `/api/categories/${editingId}` : "/api/categories";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, code, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Saqlashda xatolik yuz berdi.");
        setLoading(false);
        return;
      }

      resetForm();
      router.refresh();
    } catch {
      setError("Server bilan bog'lanishda xatolik.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (cat: CategoryItem) => {
    if (
      !window.confirm(`"${cat.name}" yo'nalishini o'chirishni tasdiqlaysizmi?`)
    ) {
      return;
    }

    setError("");
    try {
      const res = await fetch(`/api/categories/${cat.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "O'chirishda xatolik yuz berdi.");
        return;
      }
      router.refresh();
    } catch {
      setError("Server xatoligi yuz berdi.");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Add / Edit Category Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
            {editingId ? "Yo'nalishni tahrirlash" : "Yangi yo'nalish qo'shish"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Ilmiy yo&apos;nalish nomi *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Masalan: Huquqshunoslik va davlat boshqaruvi"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            OAK ixtisoslik shifri (ixtiyoriy)
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Masalan: 12.00.00"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Qisqa tavsif
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Soha qamrab oladigan tadqiqot yo'nalishlari..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60 dark:bg-sky-600"
        >
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>
            {loading
              ? "Saqlanmoqda..."
              : editingId
                ? "O'zgarishni saqlash"
                : "Yo'nalishni qo'shish"}
          </span>
        </button>
      </form>

      {/* Categories List */}
      <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-slate-800 dark:bg-slate-900">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {initialCategories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-wrap items-start justify-between gap-4 p-5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
            >
              <div className="space-y-1 flex-1 min-w-[200px]">
                <div className="flex flex-wrap items-center gap-2">
                  {cat.code && (
                    <span className="rounded bg-navy-50 px-2 py-0.5 font-mono text-xs font-semibold text-navy-900 dark:bg-navy-900/70 dark:text-sky-300">
                      {cat.code}
                    </span>
                  )}
                  <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white">
                    {cat.name}
                  </h3>
                  <span className="text-xs text-slate-500">
                    ({cat._count.publications} ta nashr)
                  </span>
                </div>
                {cat.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {cat.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-navy-600 dark:border-slate-700 dark:text-slate-200"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Tahrirlash</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>O&apos;chirish</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
