"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  FileCheck2,
  Menu,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { NAV_ITEMS, SITE_CONFIG } from "@/lib/constants";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/jurnallar") {
      return pathname.startsWith("/jurnallar");
    }
    if (href === "/maqolalar") {
      return pathname.startsWith("/maqolalar") || pathname.startsWith("/maqola/");
    }
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      {/* Top Academic Metadata Bar */}
      <div className="bg-navy-950 text-slate-200 border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-semibold tracking-wide text-amber-300">
              <FileCheck2 className="h-3.5 w-3.5" />
              {SITE_CONFIG.issnFormatted}
            </span>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline text-slate-300">
              Ochiq kirishli ilmiy nashr (Open Access • CC BY 4.0)
            </span>
            <span className="hidden lg:inline text-slate-400">|</span>
            <span className="hidden lg:inline font-mono text-slate-300">
              DOI prefiks: {SITE_CONFIG.doiPrefix}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/talablar#maqola-yuborish"
              className="hidden sm:inline-flex items-center rounded bg-amber-500/20 border border-amber-400/40 px-2.5 py-1 text-xs font-medium text-amber-200 transition hover:bg-amber-500/30"
            >
              Maqola yuborish
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:bg-white/15"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />
              <span>Admin</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Main Branding & Navigation */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-3.5">
          <Link href="/" className="flex items-center gap-3.5 group">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white shadow-sm ring-1 ring-navy-700/30 dark:bg-navy-800">
              <BookOpen className="h-6 w-6 text-amber-400 transition-transform group-hover:scale-105" />
            </div>
            <div>
              <div className="font-serif text-lg sm:text-xl font-bold tracking-tight text-navy-950 dark:text-white leading-tight">
                {SITE_CONFIG.name}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                {SITE_CONFIG.subtitle}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3.5 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-navy-900 text-white dark:bg-navy-700 dark:text-white shadow-sm"
                      : "text-slate-700 hover:bg-slate-100 hover:text-navy-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/qidiruv"
              aria-label="Qidiruv sahifasi"
              title="Kengaytirilgan qidiruv"
              className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition hover:border-navy-600 hover:text-navy-800 dark:border-slate-800 dark:text-slate-300 dark:hover:border-navy-400"
            >
              <Search className="h-4 w-4" />
            </Link>
          </nav>

          {/* Mobile Menu Trigger */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href="/qidiruv"
              aria-label="Qidiruv"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 dark:border-slate-800 dark:text-slate-300"
            >
              <Search className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menyuni ochish"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 dark:border-slate-800 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden dark:border-slate-800 dark:bg-slate-950">
          <nav className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-navy-900 text-white dark:bg-navy-700"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/talablar#maqola-yuborish"
              onClick={() => setMobileOpen(false)}
              className="mt-2 rounded-md bg-amber-500/15 px-3 py-2.5 text-center text-sm font-semibold text-amber-800 dark:text-amber-300"
            >
              Mualliflar uchun maqola yuborish
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
