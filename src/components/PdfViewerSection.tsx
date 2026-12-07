"use client";

import { useState } from "react";
import { BookOpen, ExternalLink, Maximize2, Minimize2 } from "lucide-react";
import { DownloadButton } from "./DownloadButton";

interface PdfViewerSectionProps {
  pdfUrl: string;
  entityType: "publication" | "issue";
  entityId: string;
  title: string;
  defaultOpen?: boolean;
  downloadLabel?: string;
  onDownloaded?: (newCount: number) => void;
}

export function PdfViewerSection({
  pdfUrl,
  entityType,
  entityId,
  title,
  defaultOpen = true,
  downloadLabel = "PDF yuklab olish",
  onDownloaded,
}: PdfViewerSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-navy-700 dark:text-sky-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Elektron PDF ko&apos;ruvchi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
              {title}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-navy-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {open ? "Ko'ruvchini yopish" : "Onlayn o'qish"}
          </button>

          {open && (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-navy-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {expanded ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>Kichraytirish</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Kattalashtirish</span>
                </>
              )}
            </button>
          )}

          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-navy-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Yangi oynada</span>
          </a>

          <DownloadButton
            pdfUrl={pdfUrl}
            entityType={entityType}
            entityId={entityId}
            label={downloadLabel}
            variant="compact"
            onDownloaded={onDownloaded}
          />
        </div>
      </div>

      {open && (
        <div className="bg-slate-200/70 dark:bg-slate-950 p-2 sm:p-3">
          <iframe
            src={pdfUrl}
            title={title}
            className={`w-full rounded-lg border border-slate-300 bg-white dark:border-slate-800 ${
              expanded ? "h-[820px]" : "h-[560px]"
            }`}
          />
        </div>
      )}
    </div>
  );
}
