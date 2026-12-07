import { SITE_CONFIG } from "./constants";

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .replace(/o['’ʻʼ`]/g, "o")
    .replace(/g['’ʻʼ`]/g, "g")
    .replace(/['’ʻʼ`"]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 110);
}

export interface ParsedAuthor {
  name: string;
  affiliation: string;
}

/**
 * Mualliflar qatorini tahlil qilish.
 * Format: "Karimov A.R. — TATU dotsenti, PhD; Rahimova D.A. — O'zMU doktoranti"
 * yoki har bir qatorda bittadan muallif.
 */
export function parseAuthors(raw: string): ParsedAuthor[] {
  if (!raw) return [];
  const parts = raw
    .split(/\r?\n|;/)
    .map((item) => item.trim())
    .filter(Boolean);

  return parts.map((part) => {
    const dashMatch = part.split(/\s+(?:—|–|-)\s+/);
    if (dashMatch.length >= 2) {
      return {
        name: dashMatch[0].trim(),
        affiliation: dashMatch.slice(1).join(" — ").trim(),
      };
    }
    return {
      name: part,
      affiliation: "",
    };
  });
}

export function formatAuthorsShort(raw: string): string {
  const parsed = parseAuthors(raw);
  if (parsed.length === 0) return raw;
  return parsed.map((a) => a.name).join(", ");
}

export function parseKeywords(raw: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[,;]/)
    .map((k) => k.trim())
    .filter(Boolean);
}

const UZBEK_MONTHS = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

export function formatDateUz(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "";
  const day = d.getDate();
  const month = UZBEK_MONTHS[d.getMonth()];
  const year = d.getFullYear();
  return `${day}-${month}, ${year}-yil`;
}

export interface CitationInput {
  title: string;
  authors: string;
  year: number;
  volume: number;
  issueNumber: number;
  pages: string;
  doi?: string | null;
  url?: string;
}

export function generateApaCitation(pub: CitationInput): string {
  const authorNames = parseAuthors(pub.authors)
    .map((a) => a.name)
    .join(", ");
  const doiPart = pub.doi
    ? ` https://doi.org/${pub.doi.replace(/^https?:\/\/doi\.org\//i, "")}`
    : pub.url
      ? ` ${pub.url}`
      : "";
  return `${authorNames} (${pub.year}). ${pub.title}. ${SITE_CONFIG.name}, ${pub.volume}(${pub.issueNumber}), ${pub.pages}.${doiPart}`;
}

export function generateGostCitation(pub: CitationInput): string {
  const parsed = parseAuthors(pub.authors);
  const firstAuthor = parsed[0]?.name || pub.authors;
  const allAuthors = parsed.map((a) => a.name).join(", ");
  const doiPart = pub.doi ? ` — DOI: ${pub.doi}.` : "";
  return `${firstAuthor}. ${pub.title} / ${allAuthors} // ${SITE_CONFIG.name}. — ${pub.year}. — T. ${pub.volume}, № ${pub.issueNumber}. — B. ${pub.pages}.${doiPart}`;
}

export function generateBibtexCitation(pub: CitationInput & { slug: string }): string {
  const parsed = parseAuthors(pub.authors);
  const authorsBib = parsed.map((a) => a.name).join(" and ");
  const key = pub.slug.replace(/[^a-z0-9]/gi, "").slice(0, 24) + pub.year;
  return `@article{${key},
  title = {${pub.title}},
  author = {${authorsBib}},
  journal = {${SITE_CONFIG.name}},
  year = {${pub.year}},
  volume = {${pub.volume}},
  number = {${pub.issueNumber}},
  pages = {${pub.pages}}${pub.doi ? `,\n  doi = {${pub.doi}}` : ""}
}`;
}
