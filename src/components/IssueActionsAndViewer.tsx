"use client";

import { useState } from "react";
import { BookOpen, Download } from "lucide-react";
import { DownloadButton } from "./DownloadButton";
import { PdfViewerSection } from "./PdfViewerSection";

interface IssueActionsAndViewerProps {
  issueId: string;
  issueTitle: string;
  fullPdfUrl: string | null;
  initialDownloads: number;
}

export function IssueActionsAndViewer({
  issueId,
  issueTitle,
  fullPdfUrl,
  initialDownloads,
}: IssueActionsAndViewerProps) {
  const [downloads, setDownloads] = useState(initialDownloads);
  const [readerOpen, setReaderOpen] = useState(false);

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        {fullPdfUrl ? (
          <>
            <DownloadButton
              pdfUrl={fullPdfUrl}
              entityType="issue"
              entityId={issueId}
              label="To'liq jurnalni yuklab olish (PDF)"
              variant="primary"
              onDownloaded={(next) => setDownloads(next)}
            />
            <button
              type="button"
              onClick={() => setReaderOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-navy-700 hover:text-navy-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-400"
            >
              <BookOpen className="h-4 w-4" />
              <span>{readerOpen ? "Onlayn o'qish oynasini yopish" : "Onlayn o'qish"}</span>
            </button>
          </>
        ) : (
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            To&apos;liq jurnal PDF fayli tez orada joylanadi
          </span>
        )}

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Download className="h-3.5 w-3.5" />
          <span>{downloads} marta yuklab olingan</span>
        </span>
      </div>

      {fullPdfUrl && readerOpen && (
        <div className="pt-2">
          <PdfViewerSection
            pdfUrl={fullPdfUrl}
            entityType="issue"
            entityId={issueId}
            title={`${issueTitle} — To'liq to'plam`}
            defaultOpen={true}
            downloadLabel="To'liq PDF yuklab olish"
            onDownloaded={(next) => setDownloads(next)}
          />
        </div>
      )}
    </div>
  );
}
