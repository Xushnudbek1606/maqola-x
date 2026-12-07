"use client";

import { useEffect, useState } from "react";
import { Download, Eye } from "lucide-react";
import { DownloadButton } from "./DownloadButton";

interface PublicationStatsBarProps {
  publicationId: string;
  initialViews: number;
  initialDownloads: number;
  pdfUrl: string | null;
}

export function PublicationStatsBar({
  publicationId,
  initialViews,
  initialDownloads,
  pdfUrl,
}: PublicationStatsBarProps) {
  const [views, setViews] = useState(initialViews);
  const [downloads, setDownloads] = useState(initialDownloads);

  useEffect(() => {
    let active = true;
    fetch(`/api/publications/${publicationId}/view`, { method: "POST" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.views === "number") {
          setViews(data.views);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [publicationId]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Eye className="h-3.5 w-3.5 text-navy-600 dark:text-sky-400" />
            <span>Ko&apos;rishlar</span>
          </div>
          <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {views}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Download className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Yuklab olishlar</span>
          </div>
          <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {downloads}
          </div>
        </div>
      </div>

      {pdfUrl && (
        <div className="flex flex-col">
          <DownloadButton
            pdfUrl={pdfUrl}
            entityType="publication"
            entityId={publicationId}
            label="Maqola PDF yuklab olish"
            variant="primary"
            onDownloaded={(nextCount) => setDownloads(nextCount)}
          />
        </div>
      )}
    </div>
  );
}
