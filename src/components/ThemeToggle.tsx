"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("maqola_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("maqola_theme", "light");
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Yorug' rejimga o'tish" : "Tungi rejimga o'tish"}
      title={dark ? "Yorug' rejim" : "Tungi rejim"}
      className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium text-slate-100 transition hover:bg-white/20"
    >
      {mounted && dark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-300" />
          <span className="hidden sm:inline">Yorug&apos;</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-sky-200" />
          <span className="hidden sm:inline">Tungi</span>
        </>
      )}
    </button>
  );
}
