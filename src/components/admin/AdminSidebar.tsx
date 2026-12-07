"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookCopy,
  BookOpen,
  ExternalLink,
  FileText,
  Layers,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";
import { ThemeToggle } from "@/components/ThemeToggle";

const ADMIN_LINKS = [
  { href: "/admin", label: "Boshqaruv paneli", icon: LayoutDashboard },
  { href: "/admin/jurnallar", label: "Jurnallar", icon: BookCopy },
  { href: "/admin/maqolalar", label: "Maqola va tezislar", icon: FileText },
  { href: "/admin/yonalishlar", label: "Ilmiy yo'nalishlar", icon: Layers },
];

export function AdminSidebar({ username }: { username: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-full lg:w-64 lg:shrink-0 bg-navy-950 text-slate-200 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-800 text-amber-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="font-serif text-sm font-bold text-white leading-tight">
                Admin Panel
              </div>
              <div className="text-[11px] text-slate-400">
                {SITE_CONFIG.shortName}
              </div>
            </div>
          </Link>
          <ThemeToggle />
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto p-3">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-amber-500 text-navy-950 font-semibold shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="hidden lg:block border-t border-white/10 p-4 space-y-2.5 text-xs">
        <div className="rounded-lg bg-white/5 px-3 py-2 text-slate-300">
          Foydalanuvchi: <strong className="text-white">{username}</strong>
        </div>

        <Link
          href="/"
          className="flex items-center justify-between rounded-lg border border-white/15 px-3 py-2 font-medium text-slate-200 transition hover:bg-white/10"
        >
          <span>Asosiy saytni ko&apos;rish</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500/15 border border-red-400/30 px-3 py-2 font-semibold text-red-300 transition hover:bg-red-500/25"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Tizimdan chiqish</span>
        </button>
      </div>
    </aside>
  );
}
