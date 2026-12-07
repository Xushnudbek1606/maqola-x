"use client";

import { useState } from "react";
import { Download } from "lucide-react";

interface DownloadButtonProps {
  pdfUrl: string;
  entityType: "publication" | "issue";
  entityId: string;
  label?: string;
  variant?: "primary" | "outline" | "compact";
  onDownloaded?: (newCount: number) => void;
}

export function DownloadButton({
  pdfUrl,
  entityType,
  entityId,
  label = "PDF yuklab olish",
  variant = "primary",
  onDownloaded,
}: DownloadButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const endpoint =
        entityType === "issue"
          ? `/api/issues/${entityId}/download`
          : `/api/publications/${entityId}/download`;
      const res = await fetch(endpoint, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.downloads === "number" && onDownloaded) {
          onDownloaded(data.downloads);
        }
      }
    } catch {
      // ignore tracking failure, still open PDF
    } finally {
      setLoading(false);
    }
  };

  const styles =
    variant === "primary"
      ? "inline-flex items-center justify-center gap-2 rounded-lg bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-900 dark:bg-navy-600 dark:hover:bg-navy-500"
      : variant === "compact"
        ? "inline-flex items-center gap-1.5 rounded-md border border-navy-200 bg-navy-50 px-3 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-navy-100 dark:border-navy-700 dark:bg-navy-900/60 dark:text-sky-200 dark:hover:bg-navy-800"
        : "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-navy-700 hover:text-navy-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-sky-400";

  return (
    <a
      href={pdfUrl}
      download
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={styles}
    >
      <Download className={variant === "compact" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      <span>{label}</span>
    </a>
  );
}
