export const SITE_CONFIG = {
  name: "Ilm-fan va Innovatsiya Jurnali",
  shortName: "Ilm-fan va Innovatsiya",
  domain: "maqola-x.uz",
  issn: "3030-3184",
  issnFormatted: "ISSN 3030-3184 (Online)",
  subtitle: "Respublika va xalqaro ilmiy-amaliy elektron jurnal",
  description:
    "Oliy ta'lim va ilmiy-tadqiqot muassasalari professor-o'qituvchilari, doktorantlar, mustaqil izlanuvchilar hamda iqtidorli talabalar uchun mo'ljallangan ochiq kirishli (Open Access) akademik nashr platformasi.",
  publisher: "\"Ilm-fan va Innovatsiya\" ilmiy nashriyot markazi",
  address: "Toshkent shahri, Amir Temur shoh ko'chasi, 108-uy",
  email: "tahririyat@maqola-x.uz",
  phone: "+998 (71) 205-44-88",
  telegram: "@maqola_x_tahririyat",
  frequency: "Har oyda 1 marta (yiliga 12 ta son)",
  languages: "O'zbek, ingliz va rus tillari",
  doiPrefix: "10.5281/ilm-fan",
  indexing: [
    "Google Scholar",
    "Crossref DOI",
    "OpenAIRE",
    "CyberLeninka",
    "SLIB.UZ",
    "Zenodo Academic",
  ],
};

export const NAV_ITEMS = [
  { href: "/", label: "Bosh sahifa" },
  { href: "/jurnallar", label: "Jurnallar" },
  { href: "/maqolalar", label: "Maqolalar" },
  { href: "/tezislar", label: "Tezislar" },
  { href: "/toliq-jurnal", label: "To'liq jurnal" },
  { href: "/talablar", label: "Talablar" },
] as const;

export const PUBLICATION_TYPE_LABELS: Record<string, string> = {
  MAQOLA: "Ilmiy maqola",
  TEZIS: "Tezis",
  KONFERENSIYA: "Konferensiya tezisi",
};

export const PUBLICATION_TYPE_SHORT: Record<string, string> = {
  MAQOLA: "Maqola",
  TEZIS: "Tezis",
  KONFERENSIYA: "Konferensiya",
};

export const STATUS_LABELS: Record<string, string> = {
  PUBLISHED: "Chop etilgan",
  DRAFT: "Qoralama",
};
