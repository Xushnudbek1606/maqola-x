"use client";

import { useState } from "react";
import { Check, Copy, Download, Quote } from "lucide-react";

interface CitationBoxProps {
  apa: string;
  gost: string;
  bibtex: string;
  slug: string;
}

export function CitationBox({ apa, gost, bibtex, slug }: CitationBoxProps) {
  const [activeTab, setActiveTab] = useState<"APA" | "GOST" | "BIBTEX">("APA");
  const [copied, setCopied] = useState(false);

  const currentText =
    activeTab === "APA" ? apa : activeTab === "GOST" ? gost : bibtex;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy
      const textarea = document.createElement("textarea");
      textarea.value = currentText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownloadBib = () => {
    const blob = new Blob([bibtex], { type: "application/x-bibtex;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.bib`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Quote className="h-5 w-5 text-navy-700 dark:text-sky-400" />
          <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
            Iqtibos olish (Cite)
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">
          {(["APA", "GOST", "BIBTEX"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setCopied(false);
              }}
              className={`rounded-md px-3 py-1.5 transition ${
                activeTab === tab
                  ? "bg-navy-900 text-white shadow-sm dark:bg-navy-600"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {tab === "BIBTEX" ? "BibTeX" : `${tab} formati`}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
        {activeTab === "BIBTEX" ? (
          <pre className="overflow-x-auto text-xs font-mono leading-relaxed text-slate-700 dark:text-slate-300">
            {bibtex}
          </pre>
        ) : (
          <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
            {currentText}
          </p>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Ilmiy maqola va dissertatsiyalarda adabiyotlar ro&apos;yxatiga qo&apos;shish uchun tayyor shakl.
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadBib}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-navy-700 hover:text-navy-800 dark:border-slate-700 dark:text-slate-300 dark:hover:border-sky-400"
          >
            <Download className="h-3.5 w-3.5" />
            <span>.BIB</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-white transition ${
              copied
                ? "bg-emerald-600"
                : "bg-navy-800 hover:bg-navy-900 dark:bg-navy-600 dark:hover:bg-navy-500"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Nusxalandi!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>1 bosishda nusxalash</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
