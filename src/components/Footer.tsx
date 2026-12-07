import Link from "next/link";
import { BookOpen, Globe, Mail, MapPin, Phone } from "lucide-react";
import { NAV_ITEMS, SITE_CONFIG } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-navy-900 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Journal Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-800 text-amber-400 ring-1 ring-white/15">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <div className="font-serif text-base font-bold text-white">
                  {SITE_CONFIG.name}
                </div>
                <div className="text-xs text-amber-300 font-medium">
                  {SITE_CONFIG.issnFormatted}
                </div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              {SITE_CONFIG.description}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {SITE_CONFIG.indexing.map((idxName) => (
                <span
                  key={idxName}
                  className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-300"
                >
                  {idxName}
                </span>
              ))}
            </div>
          </div>

          {/* Column 2: Sections */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Portal bo&apos;limlari
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-400 transition hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/qidiruv"
                  className="text-slate-400 transition hover:text-white"
                >
                  Kengaytirilgan qidiruv
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Publication Ethics & Info */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Nashr ma&apos;lumotlari
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <span className="text-slate-200 font-medium">Davriyligi:</span>{" "}
                {SITE_CONFIG.frequency}
              </li>
              <li>
                <span className="text-slate-200 font-medium">Nashr tillari:</span>{" "}
                {SITE_CONFIG.languages}
              </li>
              <li>
                <span className="text-slate-200 font-medium">Taqrizlash:</span>{" "}
                Ikki tomonlama yopiq taqriz (Peer Review)
              </li>
              <li>
                <span className="text-slate-200 font-medium">Litsenziya:</span>{" "}
                Creative Commons Attribution (CC BY 4.0)
              </li>
              <li>
                <span className="text-slate-200 font-medium">DOI prefiksi:</span>{" "}
                <span className="font-mono text-amber-300">{SITE_CONFIG.doiPrefix}</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Editorial Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Tahririyat bilan aloqa
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{SITE_CONFIG.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{SITE_CONFIG.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{SITE_CONFIG.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Globe className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Telegram: {SITE_CONFIG.telegram}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.name} ({SITE_CONFIG.domain}).
            Barcha huquqlar himoyalangan.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/talablar" className="hover:text-white">
              Mualliflik qoidalari
            </Link>
            <Link href="/admin" className="hover:text-white">
              Tahririyat kabineti
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
