"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

interface DeleteEntityButtonProps {
  endpoint: string;
  confirmMessage: string;
  redirectAfter?: string;
}

export function DeleteEntityButton({
  endpoint,
  confirmMessage,
  redirectAfter,
}: DeleteEntityButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm(confirmMessage)) return;
    setLoading(true);
    try {
      const res = await fetch(endpoint, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.error || "O'chirishda xatolik yuz berdi.");
        setLoading(false);
        return;
      }
      if (redirectAfter) {
        router.push(redirectAfter);
      }
      router.refresh();
    } catch {
      alert("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      title="O'chirish"
      className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
    >
      <Trash2 className="h-3.5 w-3.5" />
      <span>{loading ? "..." : "O'chirish"}</span>
    </button>
  );
}
