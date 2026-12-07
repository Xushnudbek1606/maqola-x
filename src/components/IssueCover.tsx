import { SITE_CONFIG } from "@/lib/constants";

interface IssueCoverProps {
  title: string;
  year: number;
  volume: number;
  issueNumber: number;
  issn?: string;
  coverImage?: string | null;
  className?: string;
}

export function IssueCover({
  title,
  year,
  volume,
  issueNumber,
  issn = SITE_CONFIG.issn,
  coverImage,
  className = "",
}: IssueCoverProps) {
  if (coverImage) {
    return (
      <div
        className={`relative overflow-hidden rounded-lg border border-slate-200 bg-navy-950 shadow-md aspect-[5/7] dark:border-slate-800 ${className}`}
      >
        <img
          src={coverImage}
          alt={title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-lg border border-navy-800 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 p-5 text-white shadow-md aspect-[5/7] ${className}`}
    >
      <div className="absolute inset-y-0 left-0 w-2 bg-amber-400" />
      <div className="pl-2">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-amber-300">
          ISSN {issn}
        </div>
        <div className="mt-3 font-serif text-lg font-bold leading-snug tracking-wide">
          ILM-FAN VA INNOVATSIYA
        </div>
        <div className="mt-1 text-[11px] italic text-slate-300">
          Ilmiy-amaliy elektron jurnal
        </div>
      </div>

      <div className="my-auto ml-2 rounded-md border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
          {year}-yil nashri
        </div>
        <div className="mt-1 font-serif text-base font-bold">
          {volume}-tom, {issueNumber}-son
        </div>
        <div className="mt-0.5 text-xs text-slate-200 line-clamp-1">{title}</div>
      </div>

      <div className="pl-2 flex items-center justify-between border-t border-white/15 pt-2 text-[10px] text-slate-300">
        <span>{SITE_CONFIG.domain}</span>
        <span>Toshkent • {year}</span>
      </div>
    </div>
  );
}
