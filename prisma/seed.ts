import { PrismaClient, PublicationType, PublishStatus } from "@prisma/client";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import * as fs from "fs/promises";
import * as path from "path";

const prisma = new PrismaClient();

function toPdfSafe(text: string): string {
  return text
    .replace(/[ʻʼ‘’`´]/g, "'")
    .replace(/[“”«»]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/[^\x20-\x7E\n]/g, "");
}

function wrapText(text: string, maxChars: number): string[] {
  const safe = toPdfSafe(text);
  const paragraphs = safe.split(/\n+/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = "";
    for (const word of words) {
      if ((current + " " + word).trim().length <= maxChars) {
        current = (current + " " + word).trim();
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    lines.push("");
  }
  return lines;
}

function generateIssueCoverSvg(opts: {
  year: number;
  volume: number;
  issueNumber: number;
  totalNumber: number;
  accentHex: string;
  secondaryHex: string;
  monthLabel: string;
}): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 840" width="600" height="840">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b172e"/>
      <stop offset="55%" stop-color="#14274a"/>
      <stop offset="100%" stop-color="${opts.accentHex}"/>
    </linearGradient>
    <linearGradient id="goldLine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#facc15"/>
    </linearGradient>
  </defs>
  <rect width="600" height="840" fill="url(#bg)"/>
  
  <!-- Decorative geometric academic grid -->
  <g stroke="#ffffff" stroke-opacity="0.07" fill="none">
    <circle cx="520" cy="140" r="180" stroke-width="1.5"/>
    <circle cx="520" cy="140" r="240" stroke-width="1"/>
    <circle cx="80" cy="740" r="210" stroke-width="1.5"/>
    <line x1="48" y1="0" x2="48" y2="840" stroke-width="1"/>
    <line x1="552" y1="0" x2="552" y2="840" stroke-width="1"/>
  </g>

  <!-- Left spine bar -->
  <rect x="0" y="0" width="18" height="840" fill="${opts.secondaryHex}"/>
  <rect x="18" y="0" width="4" height="840" fill="#eab308" opacity="0.85"/>

  <!-- Top ISSN & Open Access Header -->
  <rect x="64" y="48" width="472" height="40" rx="4" fill="#ffffff" fill-opacity="0.08"/>
  <text x="82" y="73" fill="#e2e8f0" font-family="Georgia, serif" font-size="13" letter-spacing="1.5">ISSN 3030-3184 (ONLINE)</text>
  <text x="518" y="73" text-anchor="end" fill="#facc15" font-family="Arial, sans-serif" font-weight="bold" font-size="12" letter-spacing="1.2">OPEN ACCESS</text>

  <!-- Main Journal Emblem & Title -->
  <text x="64" y="165" fill="#93b4df" font-family="Arial, sans-serif" font-size="13" font-weight="bold" letter-spacing="2.5">RESPUBLIKA VA XALQARO ILMIY-AMALIY JURNAL</text>
  <rect x="64" y="182" width="110" height="4" fill="url(#goldLine)"/>

  <text x="64" y="248" fill="#ffffff" font-family="Georgia, serif" font-weight="bold" font-size="44" letter-spacing="1">ILM-FAN VA</text>
  <text x="64" y="302" fill="#ffffff" font-family="Georgia, serif" font-weight="bold" font-size="44" letter-spacing="1">INNOVATSIYA</text>
  <text x="64" y="346" fill="#cbd5e1" font-family="Georgia, serif" font-style="italic" font-size="22">Ilmiy maqolalar va tezislar to'plami</text>

  <!-- Central Issue Card -->
  <rect x="64" y="410" width="472" height="190" rx="10" fill="#ffffff" fill-opacity="0.09" stroke="#ffffff" stroke-opacity="0.18"/>
  <text x="92" y="458" fill="#facc15" font-family="Arial, sans-serif" font-weight="bold" font-size="15" letter-spacing="2">${opts.year}-YIL • ${opts.monthLabel.toUpperCase()}</text>
  <text x="92" y="516" fill="#ffffff" font-family="Georgia, serif" font-weight="bold" font-size="40">${opts.volume}-tom, ${opts.issueNumber}-son (${opts.totalNumber})</text>
  <text x="92" y="562" fill="#dce6f4" font-family="Arial, sans-serif" font-size="15">DOI: 10.5281/ilm-fan.${opts.year}.${opts.issueNumber}</text>

  <!-- Disciplines list -->
  <text x="64" y="665" fill="#93b4df" font-family="Arial, sans-serif" font-size="12" letter-spacing="1.2">AXBOROT TEXNOLOGIYALARI • PEDAGOGIKA • IQTISODIYOT</text>
  <text x="64" y="688" fill="#93b4df" font-family="Arial, sans-serif" font-size="12" letter-spacing="1.2">FILOLOGIYA • TABIIY VA TEXNIKA FANLARI</text>

  <!-- Footer -->
  <line x1="64" y1="742" x2="536" y2="742" stroke="#ffffff" stroke-opacity="0.2"/>
  <text x="64" y="776" fill="#ffffff" font-family="Arial, sans-serif" font-weight="bold" font-size="15">MAQOLA-X.UZ</text>
  <text x="536" y="776" text-anchor="end" fill="#cbd5e1" font-family="Arial, sans-serif" font-size="14">Toshkent — ${opts.year}</text>
</svg>`;
}

async function generatePublicationPdf(pub: {
  title: string;
  authors: string;
  abstract: string;
  keywords: string;
  content: string;
  pages: string;
  udk: string;
  doi: string;
  issueTitle: string;
  categoryName: string;
  typeLabel: string;
}): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const fontBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);

  let page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();
  let y = height - 52;

  // Header bar
  page.drawRectangle({
    x: 45,
    y: height - 68,
    width: width - 90,
    height: 30,
    color: rgb(0.08, 0.15, 0.29),
  });
  page.drawText(toPdfSafe("ILM-FAN VA INNOVATSIYA JURNALI  |  ISSN 3030-3184"), {
    x: 56,
    y: height - 57,
    size: 10,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText(toPdfSafe(`${pub.issueTitle} | B. ${pub.pages}`), {
    x: width - 220,
    y: height - 57,
    size: 9.5,
    font: fontRegular,
    color: rgb(0.92, 0.85, 0.4),
  });

  y = height - 95;

  // Meta UDK & DOI & Type
  page.drawText(
    toPdfSafe(`${pub.typeLabel.toUpperCase()}  |  Yo'nalish: ${pub.categoryName}`),
    {
      x: 45,
      y,
      size: 10,
      font: fontBold,
      color: rgb(0.15, 0.3, 0.58),
    }
  );
  y -= 16;
  page.drawText(toPdfSafe(`UDK: ${pub.udk}     DOI: ${pub.doi}`), {
    x: 45,
    y,
    size: 10,
    font: fontRegular,
    color: rgb(0.3, 0.35, 0.42),
  });
  y -= 26;

  // Title
  for (const line of wrapText(pub.title.toUpperCase(), 68)) {
    if (!line) continue;
    page.drawText(line, {
      x: 45,
      y,
      size: 14,
      font: fontBold,
      color: rgb(0.06, 0.1, 0.2),
    });
    y -= 19;
  }
  y -= 8;

  // Authors
  for (const line of wrapText(pub.authors, 82)) {
    if (!line) continue;
    page.drawText(line, {
      x: 45,
      y,
      size: 11,
      font: fontItalic,
      color: rgb(0.15, 0.2, 0.3),
    });
    y -= 15;
  }
  y -= 12;

  // Abstract box
  page.drawLine({
    start: { x: 45, y },
    end: { x: width - 45, y },
    thickness: 0.8,
    color: rgb(0.75, 0.8, 0.88),
  });
  y -= 16;

  page.drawText("Annotatsiya:", {
    x: 45,
    y,
    size: 11,
    font: fontBold,
    color: rgb(0.08, 0.15, 0.29),
  });
  y -= 15;

  for (const line of wrapText(pub.abstract, 88)) {
    if (!line) continue;
    page.drawText(line, {
      x: 45,
      y,
      size: 10.5,
      font: fontRegular,
      color: rgb(0.18, 0.2, 0.25),
    });
    y -= 14;
  }
  y -= 6;

  page.drawText(toPdfSafe(`Kalit so'zlar: ${pub.keywords}`), {
    x: 45,
    y,
    size: 10,
    font: fontItalic,
    color: rgb(0.15, 0.25, 0.45),
  });
  y -= 14;

  page.drawLine({
    start: { x: 45, y },
    end: { x: width - 45, y },
    thickness: 0.8,
    color: rgb(0.75, 0.8, 0.88),
  });
  y -= 22;

  // Main Body
  const bodyLines = wrapText(pub.content, 86);
  for (const line of bodyLines) {
    if (y < 65) {
      page = pdfDoc.addPage([595.28, 841.89]);
      y = height - 55;
    }
    if (!line) {
      y -= 8;
      continue;
    }
    const isHeading =
      line.startsWith("1.") ||
      line.startsWith("2.") ||
      line.startsWith("3.") ||
      line.startsWith("4.") ||
      line.startsWith("Xulosa") ||
      line.startsWith("Foydalanilgan");
    page.drawText(line, {
      x: 45,
      y,
      size: isHeading ? 11.5 : 11,
      font: isHeading ? fontBold : fontRegular,
      color: rgb(0.1, 0.12, 0.16),
    });
    y -= 15;
  }

  // Footer on all pages
  const pages = pdfDoc.getPages();
  pages.forEach((p, idx) => {
    p.drawLine({
      start: { x: 45, y: 44 },
      end: { x: width - 45, y: 44 },
      thickness: 0.5,
      color: rgb(0.8, 0.83, 0.88),
    });
    p.drawText(
      toPdfSafe(`maqola-x.uz — Ilm-fan va Innovatsiya Jurnali (${pub.issueTitle})`),
      {
        x: 45,
        y: 30,
        size: 9,
        font: fontRegular,
        color: rgb(0.4, 0.45, 0.52),
      }
    );
    p.drawText(`Sahifa ${idx + 1} / ${pages.length}`, {
      x: width - 115,
      y: 30,
      size: 9,
      font: fontRegular,
      color: rgb(0.4, 0.45, 0.52),
    });
  });

  return pdfDoc.save();
}

async function generateFullIssuePdf(issue: {
  title: string;
  year: number;
  volume: number;
  issueNumber: number;
  issn: string;
  description: string;
  publications: Array<{
    title: string;
    authors: string;
    pages: string;
    type: string;
    abstract: string;
    doi: string;
  }>;
}): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const fontBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);

  // Page 1: Cover / Title page
  const cover = pdfDoc.addPage([595.28, 841.89]);
  const { width, height } = cover.getSize();

  cover.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: rgb(0.06, 0.12, 0.24),
  });
  cover.drawRectangle({
    x: 0,
    y: 0,
    width: 18,
    height,
    color: rgb(0.85, 0.65, 0.1),
  });

  cover.drawText("ISSN 3030-3184 (ONLINE)   |   OPEN ACCESS", {
    x: 55,
    y: height - 75,
    size: 11,
    font: fontBold,
    color: rgb(0.92, 0.8, 0.3),
  });

  cover.drawText("ILM-FAN VA INNOVATSIYA", {
    x: 55,
    y: height - 175,
    size: 32,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  cover.drawText("JURNALI", {
    x: 55,
    y: height - 215,
    size: 30,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  cover.drawText("Respublika va xalqaro ilmiy-amaliy elektron jurnal", {
    x: 55,
    y: height - 252,
    size: 14,
    font: fontItalic,
    color: rgb(0.78, 0.85, 0.95),
  });

  cover.drawRectangle({
    x: 55,
    y: height - 410,
    width: width - 110,
    height: 115,
    color: rgb(0.11, 0.2, 0.38),
  });

  cover.drawText(toPdfSafe(issue.title), {
    x: 75,
    y: height - 340,
    size: 24,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  cover.drawText(
    toPdfSafe(`${issue.volume}-tom, ${issue.issueNumber}-son  |  To'liq jurnal to'plami`),
    {
      x: 75,
      y: height - 372,
      size: 13,
      font: fontRegular,
      color: rgb(0.92, 0.8, 0.3),
    }
  );

  let descY = height - 465;
  for (const line of wrapText(issue.description, 74)) {
    if (!line) continue;
    cover.drawText(line, {
      x: 55,
      y: descY,
      size: 12,
      font: fontRegular,
      color: rgb(0.85, 0.9, 0.96),
    });
    descY -= 18;
  }

  cover.drawText(toPdfSafe(`Toshkent - ${issue.year}  |  maqola-x.uz`), {
    x: 55,
    y: 55,
    size: 12,
    font: fontBold,
    color: rgb(0.85, 0.9, 0.96),
  });

  // Page 2: Mundarija (Table of Contents)
  let tocPage = pdfDoc.addPage([595.28, 841.89]);
  let y = height - 60;

  tocPage.drawText(toPdfSafe(`MUNDARIJA - ${issue.title}`), {
    x: 45,
    y,
    size: 16,
    font: fontBold,
    color: rgb(0.08, 0.15, 0.29),
  });
  y -= 12;
  tocPage.drawLine({
    start: { x: 45, y },
    end: { x: width - 45, y },
    thickness: 1.2,
    color: rgb(0.08, 0.15, 0.29),
  });
  y -= 26;

  issue.publications.forEach((pub, idx) => {
    if (y < 140) {
      tocPage = pdfDoc.addPage([595.28, 841.89]);
      y = height - 60;
    }

    tocPage.drawText(
      toPdfSafe(`${idx + 1}. [${pub.type}]  Betlar: ${pub.pages}  |  DOI: ${pub.doi}`),
      {
        x: 45,
        y,
        size: 10,
        font: fontBold,
        color: rgb(0.15, 0.32, 0.6),
      }
    );
    y -= 15;

    for (const line of wrapText(pub.title, 80)) {
      if (!line) continue;
      tocPage.drawText(line, {
        x: 45,
        y,
        size: 11.5,
        font: fontBold,
        color: rgb(0.08, 0.1, 0.15),
      });
      y -= 15;
    }

    for (const line of wrapText(pub.authors, 84)) {
      if (!line) continue;
      tocPage.drawText(line, {
        x: 45,
        y,
        size: 10,
        font: fontItalic,
        color: rgb(0.3, 0.35, 0.42),
      });
      y -= 14;
    }

    for (const line of wrapText(pub.abstract, 88).slice(0, 3)) {
      if (!line) continue;
      tocPage.drawText(line, {
        x: 45,
        y,
        size: 9.5,
        font: fontRegular,
        color: rgb(0.25, 0.28, 0.32),
      });
      y -= 13;
    }

    y -= 14;
  });

  return pdfDoc.save();
}

async function main() {
  console.log("Ma'lumotlar bazasini tozalash va namuna ma'lumotlarni yuklash boshlandi...");

  const coversDir = path.join(process.cwd(), "public", "uploads", "covers");
  const pdfsDir = path.join(process.cwd(), "public", "uploads", "pdfs");
  await fs.mkdir(coversDir, { recursive: true });
  await fs.mkdir(pdfsDir, { recursive: true });

  await prisma.publication.deleteMany();
  await prisma.journalIssue.deleteMany();
  await prisma.category.deleteMany();

  // 1. Ilmiy yo'nalishlar (Categories)
  const categoriesData = [
    {
      name: "Axborot texnologiyalari va sun'iy intellekt",
      slug: "axborot-texnologiyalari",
      code: "05.01.00",
      description:
        "Dasturiy injiniring, mashinaviy o'qitish, kiberxavfsizlik, bulutli hisoblash va raqamli tizimlar arxitekturasi bo'yicha tadqiqotlar.",
    },
    {
      name: "Pedagogika va zamonaviy ta'lim",
      slug: "pedagogika",
      code: "13.00.00",
      description:
        "Oliy va umumiy o'rta ta'lim metodikasi, raqamli didaktika, kompetensiyaviy yondashuv hamda inklyuziv ta'lim texnologiyalari.",
    },
    {
      name: "Iqtisodiyot va raqamli moliya",
      slug: "iqtisodiyot",
      code: "08.00.00",
      description:
        "Makroiqtisodiy tahlil, yashil iqtisodiyot, fintex ekotizimi, investitsion muhit va mintaqaviy tadbirkorlik rivoji.",
    },
    {
      name: "Filologiya va amaliy tilshunoslik",
      slug: "filologiya",
      code: "10.00.00",
      description:
        "O'zbek kompyuter lingvistikasi, korpus tilshunosligi, qiyosiy adabiyotshunoslik va tarjimashunoslik masalalari.",
    },
    {
      name: "Tabiiy va aniq fanlar",
      slug: "tabiiy-fanlar",
      code: "01.00.00",
      description:
        "Amaliy matematika, fizika, ekologiya, biotexnologiya va qayta tiklanuvchi energiya manbalari bo'yicha ilmiy izlanishlar.",
    },
    {
      name: "Texnika va muhandislik fanlari",
      slug: "texnika-fanlari",
      code: "05.00.00",
      description:
        "Sanoat avtomatizatsiyasi, mexatronika, energetika tizimlari, qurilish muhandisligi va intellektual transport tizimlari.",
    },
  ];

  const categoryMap: Record<string, { id: string; name: string }> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({ data: cat });
    categoryMap[cat.slug] = { id: created.id, name: created.name };
  }

  // 2. Jurnal sonlari va nashrlar ma'lumotlari
  const issuesSeed = [
    {
      title: "2025-yil, 4-son (11)",
      slug: "2025-yil-4-son-11",
      year: 2025,
      volume: 3,
      issueNumber: 4,
      totalNumber: 11,
      monthLabel: "Noyabr",
      accentHex: "#1e3a8a",
      secondaryHex: "#1d4ed8",
      issn: "3030-3184",
      publishedAt: new Date("2025-11-24T10:00:00Z"),
      downloads: 184,
      description:
        "Jurnalning 2025-yil yakuniy 4-sonida raqamli iqtisodiyot transformatsiyasi, tabiiy tilni qayta ishlash algoritmlari hamda zamonaviy pedagogik texnologiyalarga bag'ishlangan ilmiy maqolalar va respublika anjumani tezislari jamlangan.",
      publications: [
        {
          title:
            "O'zbek tili milliy korpusida morfologik teglash algoritmlarini neyron tarmoqlar asosida takomillashtirish",
          slug: "ozbek-tili-milliy-korpusida-morfologik-teglash-algoritmlari",
          type: PublicationType.MAQOLA,
          categorySlug: "filologiya",
          authors:
            "Xolmatova Sevara Rustamovna — Alisher Navoiy nomidagi Toshkent davlat o'zbek tili va adabiyoti universiteti dotsenti, PhD; Yo'ldoshev Bekzod Akramovich — O'zMU Kompyuter lingvistikasi kafedrasi tayanch doktoranti",
          pages: "5–14",
          sortOrder: 1,
          udk: "81'322.2:004.8",
          doi: "10.5281/ilm-fan.2025.4.01",
          views: 342,
          downloads: 129,
          publishedAt: new Date("2025-11-24T10:00:00Z"),
          keywords:
            "kompyuter lingvistikasi, milliy korpus, morfologik tahlil, BiLSTM-CRF, o'zbek tili, agglyutinativ tillar",
          abstract:
            "Mazkur maqolada agglyutinativ xususiyatga ega bo'lgan o'zbek tili matnlarini avtomatik morfologik teglashda (POS-tagging) gibrid qoidaviy va BiLSTM-CRF neyron arxitekturasini qo'llash samaradorligi tadqiq etilgan. 120 ming gapdan iborat annotatsiyalangan korpus ustida o'tkazilgan tajribalar natijasida omonim qo'shimchalarni farqlash aniqligi 96,4 foizga yetkazildi.",
          content: `1. Kirish
Agglyutinativ tillar oilasiga mansub o'zbek tilida so'z shakllarining boyligi va affiksal omonimiya darajasining yuqoriligi tabiiy tilni qayta ishlash (NLP) tizimlari oldiga murakkab ilmiy-amaliy vazifalarni qo'yadi.

2. Tadqiqot metodologiyasi
Taklif etilayotgan model ikki bosqichda ishlaydi: birinchi bosqichda leksik-morfologik analizator yordamida barcha mumkin bo'lgan morfema zanjirlari shakllantiriladi, ikkinchi bosqichda esa BiLSTM-CRF kontekstual vektorlar orqali eng ehtimolli tegni tanlaydi.

3. Tajriba natijalari va tahlil
Standart HMM va CRF modellariga nisbatan taklif etilgan gibrid yondashuv F1-o'lchovi bo'yicha 4,8% yuqori ko'rsatkich qayd etdi. Ayniqsa kelishik va egalik qo'shimchalarining sintaktik vazifasini aniqlashda xatoliklar sezilarli kamaydi.

Xulosa
Ishlab chiqilgan dasturiy modul o'zbek tili milliy korpusi, imlo tekshirgichlar va mashina tarjimasi tizimlari uchun ishonchli tayanch bo'lib xizmat qiladi.`,
        },
        {
          title:
            "Mintaqaviy sanoat korxonalarida yashil investitsiyalar samaradorligini ekonometrik baholash modellari",
          slug: "mintaqaviy-sanoat-korxonalarida-yashil-investitsiyalar-samaradorligi",
          type: PublicationType.MAQOLA,
          categorySlug: "iqtisodiyot",
          authors:
            "Abdurahmonov Jamshidbek Tohirovich — Toshkent davlat iqtisodiyot universiteti professori, DSc; Normatova Nilufar Shuhratovna — TDIU mustaqil izlanuvchisi",
          pages: "15–25",
          sortOrder: 2,
          udk: "330.322:502.131.1",
          doi: "10.5281/ilm-fan.2025.4.02",
          views: 289,
          downloads: 104,
          publishedAt: new Date("2025-11-24T11:00:00Z"),
          keywords:
            "yashil iqtisodiyot, ESG standartlari, panel ma'lumotlar, sanoat modernizatsiyasi, energiya tejamkorlik",
          abstract:
            "Ushbu ilmiy maqolada O'zbekistonning yirik sanoat hududlarida 2019–2025-yillar davomida amalga oshirilgan ekologik toza va energiya tejamkor investitsiya loyihalarining korxonalar rentabelligiga ta'siri panel regressiya usulida baholangan. Tadqiqotda ESG mezonlarini joriy etgan korxonalarda operatsion xarajatlar o'rtacha 14,2 foizga qisqargani aniqlandi.",
          content: `1. Kirish
Iqlim o'zgarishi va resurslar cheklanganligi sharoitida sanoat korxonalarini dekarbonizatsiya qilish milliy iqtisodiyot raqobatbardoshligining asosiy omiliga aylanmoqda.

2. Ma'lumotlar bazasi va usullar
Tadqiqotda 48 ta o'rta va yirik sanoat korxonasining 6 yillik moliyaviy hamda ekologik hisobotlari Fixed Effects va Arellano-Bond GMM ekonometrik modellari yordamida tahlil qilindi.

3. Asosiy natijalar
Quyosh fotoelektr stansiyalari va yopiq suv aylanish tizimlariga yo'naltirilgan kapital qo'yilmalar 3,4 yil ichida o'zini to'liq qoplashi hamda eksport salohiyatini oshirishi isbotlandi.

Xulosa
Yashil obligatsiyalar va imtiyozli soliq mexanizmlarini kengaytirish mintaqaviy sanoatning barqaror o'sishini ta'minlaydi.`,
        },
        {
          title:
            "Muhandislik yo'nalishi talabalarida loyihaviy fikrlash kompetensiyasini STEAM yondashuvi asosida rivojlantirish",
          slug: "muhandislik-talabalarida-loyihaviy-fikrlash-steam-yondashuvi",
          type: PublicationType.TEZIS,
          categorySlug: "pedagogika",
          authors:
            "Qodirova Mahliyo Erkinovna — Nizomiy nomidagi Toshkent davlat pedagogika universiteti katta o'qituvchisi",
          pages: "26–30",
          sortOrder: 3,
          udk: "378.147:62",
          doi: "10.5281/ilm-fan.2025.4.03",
          views: 198,
          downloads: 76,
          publishedAt: new Date("2025-11-24T12:00:00Z"),
          keywords:
            "STEAM ta'lim, loyihaga asoslangan ta'lim, muhandislik didaktikasi, amaliy ko'nikma, oliy ta'lim",
          abstract:
            "Mazkur tezisda texnika oliy ta'lim muassasalarida laboratoriya mashg'ulotlarini fanlararo STEAM integratsiyasi asosida tashkil etishning metodik afzalliklari yoritilgan. Kichik jamoaviy prototiplash topshiriqlari talabalarning mustaqil muammo yechish ko'rsatkichini 28 foizga oshirishi ko'rsatib berilgan.",
          content: `1. Muammoning dolzarbligi
Zamonaviy sanoat 4.0 talablari bo'lajak muhandislardan nafaqat nazariy bilim, balki fanlararo amaliy loyihalarni mustaqil modellashtirish malakasini talab etmoqda.

2. Taklif etilayotgan metodika
Semestr davomida fizika, dasturlash va mikroelektronika fanlari yagona amaliy keys atrofida birlashtirilib, talabalar real datchiklar bilan ishlovchi maket yaratadilar.

Xulosa
Tajriba-sinov guruhlarida o'zlashtirish sifati va innovatsion tanlovlardagi ishtirok sezilarli darajada oshgani tasdiqlandi.`,
        },
      ],
    },
    {
      title: "2026-yil, 1-son (12)",
      slug: "2026-yil-1-son-12",
      year: 2026,
      volume: 4,
      issueNumber: 1,
      totalNumber: 12,
      monthLabel: "Mart",
      accentHex: "#0f4c81",
      secondaryHex: "#0284c7",
      issn: "3030-3184",
      publishedAt: new Date("2026-03-18T09:00:00Z"),
      downloads: 276,
      description:
        "2026-yilning 1-sonida kiberxavfsizlik va tarmoq trafigini intellektual tahlil qilish, qishloq xo'jaligida suv resurslarini IoT yordamida boshqarish hamda raqamli pedagogika yo'nalishidagi dolzarb ilmiy maqola va tezislar chop etilgan.",
      publications: [
        {
          title:
            "Korporativ tarmoqlarda DDoS va anomaliya hujumlarini chuqur o'qitish (Transformer-CNN) modellari yordamida erta aniqlash",
          slug: "korporativ-tarmoqlarda-ddos-hujumlarini-chuqur-oqitish-yordamida-aniqlash",
          type: PublicationType.MAQOLA,
          categorySlug: "axborot-texnologiyalari",
          authors:
            "Karimov Anvar Rustamovich — Muhammad al-Xorazmiy nomidagi Toshkent axborot texnologiyalari universiteti dotsenti, PhD; Tursunov Sardorbek Ulug'bek o'g'li — TATU Axborot xavfsizligi kafedrasi doktoranti",
          pages: "4–13",
          sortOrder: 1,
          udk: "004.056.53:004.85",
          doi: "10.5281/ilm-fan.2026.1.01",
          views: 486,
          downloads: 215,
          publishedAt: new Date("2026-03-18T09:00:00Z"),
          keywords:
            "kiberxavfsizlik, IDS, DDoS aniqlash, Transformer-CNN, tarmoq trafigi, CICIDS2019",
          abstract:
            "Ushbu maqolada yuqori tezlikdagi korporativ va bulutli tarmoqlarda yashirin hamda taqsimlangan xizmat ko'rsatishdan voz kechish (DDoS) hujumlarini real vaqt rejimida aniqlovchi gibrid Transformer-CNN arxitekturasi ishlab chiqilgan. Model fazoviy va vaqtinchalik trafik belgilarini birgalikda ajratib olib, CICIDS va lokal korporativ datasetlarda 99,18% aniqlik hamda 4,2 millisekundlik kechikish ko'rsatkichini namoyish etdi.",
          content: `1. Kirish
Raqamli davlat xizmatlari va moliyaviy infratuzilmaning kengayishi bilan ko'p vektorli kiberhujumlar soni keskin ortib bormoqda. An'anaviy signaturaga asoslangan tizimlar yangi avlod (zero-day) trafik anomaliyalarini o'z vaqtida payqashda qiyinchilikka duch keladi.

2. Arxitektura va matematik model
Taklif etilgan modelda 1D-CNN qatlamlari paket sarlavhalaridagi lokal korrelyatsiyani ajratib olsa, Multi-Head Self-Attention bloki uzoq muddatli oqim (flow) ketma-ketliklaridagi yashirin bog'liqliklarni hisoblaydi.

3. Eksperimental baholash
Tajribalar Python va PyTorch muhitida o'tkazildi. False Positive Rate (yolg'on trevoga darajasi) 0,31% gacha tushirildi, bu esa yuqori yuklamali serverlarda tarmoq o'tkazuvchanligini saqlab qolish imkonini beradi.

Xulosa
Taklif etilgan intellektual modul milliy ma'lumotlar markazlari va bank-moliya tarmoqlarining SIEM/IDS tizimlariga bevosita integratsiya qilinishi mumkin.`,
        },
        {
          title:
            "Tomchilatib sug'orish tizimlarida tuproq namligini LoRaWAN simsiz sensor tarmoqlari orqali intellektual boshqarish",
          slug: "tomchilatib-sugorishda-lorawan-sensor-tarmoqlari-boshqaruvi",
          type: PublicationType.MAQOLA,
          categorySlug: "texnika-fanlari",
          authors:
            "Mirzayev Otabek Habibullayevich — \"TIQXMMI\" Milliy tadqiqot universiteti professori, DSc; Ergashov Diyorbek Salimovich — TIQXMMI kichik ilmiy xodimi",
          pages: "14–23",
          sortOrder: 2,
          udk: "631.674.6:681.518",
          doi: "10.5281/ilm-fan.2026.1.02",
          views: 367,
          downloads: 148,
          publishedAt: new Date("2026-03-18T10:00:00Z"),
          keywords:
            "aqlli qishloq xo'jaligi, LoRaWAN, IoT sensorlar, suv tejamkorligi, avtomatik klapan, agrotexnologiya",
          abstract:
            "Maqolada suv tanqis bo'lgan hududlardagi bog'dorchilik va paxtachilik maydonlari uchun uzoq masofali kam quvvatli LoRaWAN protokoliga asoslangan avtomatlashtirilgan sug'orish tizimi loyihalangan. Dala sinovlarida suv sarfi an'anaviy usulga nisbatan 36 foizga tejalgani va datchik tugunlarining avtonom ishlash muddati 3 yilga yetgani tasdiqlandi.",
          content: `1. Kirish
Markaziy Osiyo mintaqasida suv resurslaridan oqilona foydalanish agrosanoat majmuasining eng ustuvor strategik vazifasidir.

2. Qurilma va tarmoq topologiyasi
Har bir gektarda o'rnatilgan namlik, harorat va elektr o'tkazuvchanlik sensorlari ma'lumotlarni 8 km radiusdagi bazaviy shlyuzga uzatadi. Bulutli kontroller evapotranspiratsiya koeffitsiyentini hisoblab, elektromagnit klapanlarni avtomatik boshqaradi.

3. Dala tajribasi natijalari
Sirdaryo va Jizzax viloyatlaridagi 45 gektar tajriba maydonida hosildorlik 18% ga oshib, elektr energiyasi hamda suv sarfi sezilarli qisqardi.

Xulosa
Ishlab chiqilgan mahalliy apparat-dasturiy majmua import muqobillariga qaraganda 2,4 barobar arzon bo'lib, fermer xo'jaliklarida keng joriy etishga tavsiya etiladi.`,
        },
        {
          title:
            "Oliy ta'limda adaptiv o'quv platformalarining talabalar kognitiv faolligiga ta'siri tahlili",
          slug: "oliy-talimda-adaptiv-oquv-platformalarining-kognitiv-tasiri",
          type: PublicationType.TEZIS,
          categorySlug: "pedagogika",
          authors:
            "Usmonova Shahnoza Baxtiyorovna — Samarqand davlat universiteti Pedagogika va psixologiya kafedrasi dotsenti, PhD",
          pages: "24–28",
          sortOrder: 3,
          udk: "378.018.43:004.9",
          doi: "10.5281/ilm-fan.2026.1.03",
          views: 254,
          downloads: 93,
          publishedAt: new Date("2026-03-18T11:00:00Z"),
          keywords:
            "adaptiv ta'lim, individual trayektoriya, LMS, raqamli didaktika, o'quv motivatsiyasi",
          abstract:
            "Tezisda talabalarning o'zlashtirish sur'ati va bilim bo'shliqlariga qarab topshiriqlar murakkabligini moslashtiruvchi raqamli o'quv muhitining samaradorligi tahlil qilingan. 210 nafar bakalavriat talabasi ishtirokidagi pedagogik tajriba mustaqil ta'lim samaradorligi 24 foizga oshganini ko'rsatdi.",
          content: `1. Kirish
Yagona standartdagi topshiriqlar guruhdagi turli tayyorgarlik darajasiga ega talabalarning barchasi uchun birdek samarali bo'la olmaydi.

2. Tadqiqot natijalari
Adaptiv diagnostika algoritmi har bir mavzu yakunida mikro-test natijalariga ko'ra qo'shimcha vizual va amaliy materiallarni tavsiya qildi, natijada yakuniy nazorat ko'rsatkichlari barqaror o'sdi.`,
        },
        {
          title:
            "Kremniyli quyosh panellari sirtining changlanish sharoitida FIK o'zgarishini matematik modellashtirish",
          slug: "quyosh-panellari-changlanish-sharoitida-fik-modellashtirish",
          type: PublicationType.TEZIS,
          categorySlug: "tabiiy-fanlar",
          authors:
            "Sattorov Azizbek Murodovich — Mirzo Ulug'bek nomidagi O'zbekiston Milliy universiteti Yarimo'tkazgichlar fizikasi kafedrasi katta o'qituvchisi",
          pages: "29–33",
          sortOrder: 4,
          udk: "621.383.51:535.215",
          doi: "10.5281/ilm-fan.2026.1.04",
          views: 221,
          downloads: 88,
          publishedAt: new Date("2026-03-18T12:00:00Z"),
          keywords:
            "fotovoltaika, quyosh energetikasi, FIK, chang zarrachalari, optik yutilish, iqlim omillari",
          abstract:
            "Mazkur konferensiya tezisida quruq va changli kontinental iqlim sharoitida monokristall kremniyli quyosh modullari yuzasida aerozol qatlamining to'planishi va uning foydali ish koeffitsiyentiga ta'siri eksperimental hamda matematik jihatdan baholangan.",
          content: `1. Masalaning qo'yilishi
Yoz va kuz oylarida 20 kunlik tabiiy changlanish quyosh modullarining quvvat ishlab chiqarishini 11-17% gacha kamaytirishi kuzatildi.

2. Taklif va yechim
Antistatik nanoqoplamalar va optimal o'rnatish burchagini tanlash orqali quvvat yo'qotilishini ikki barobar qisqartirish imkoniyati asoslab berildi.`,
        },
      ],
    },
    {
      title: "2026-yil, 2-son (13)",
      slug: "2026-yil-2-son-13",
      year: 2026,
      volume: 4,
      issueNumber: 2,
      totalNumber: 13,
      monthLabel: "Sentabr",
      accentHex: "#1e3a69",
      secondaryHex: "#2563eb",
      issn: "3030-3184",
      publishedAt: new Date("2026-09-20T09:00:00Z"),
      downloads: 349,
      description:
        "Jurnalning eng yangi 2026-yil 2-soni (13-umumiy son) tibbiy tasvirlarni sun'iy intellekt yordamida diagnostika qilish, tijorat banklarida raqamli skoring tizimlari, o'zbek ilmiy terminologiyasi va ekologiya masalalariga bag'ishlangan saralangan ilmiy ishlarni o'z ichiga oladi.",
      publications: [
        {
          title:
            "Tibbiy rentgen va KT tasvirlarida o'pka patologiyalarini Vision Transformer hamda Explainable AI yordamida yuqori aniqlikda tasniflash",
          slug: "tibbiy-tasvirlarda-opka-patologiyalarini-vision-transformer-tahlili",
          type: PublicationType.MAQOLA,
          categorySlug: "axborot-texnologiyalari",
          authors:
            "Rahimov Boburjon Shavkatovich — Toshkent axborot texnologiyalari universiteti professori, DSc; Alimova Zilola Ravshanovna — TATU Sun'iy intellekt laboratoriyasi katta ilmiy xodimi, PhD",
          pages: "5–15",
          sortOrder: 1,
          udk: "004.932:616.24-073.75",
          doi: "10.5281/ilm-fan.2026.2.01",
          views: 618,
          downloads: 274,
          publishedAt: new Date("2026-09-20T09:00:00Z"),
          keywords:
            "sun'iy intellekt, tibbiy diagnostika, Vision Transformer, Grad-CAM, Explainable AI, kompyuter tomografiyasi",
          abstract:
            "Ushbu ilmiy maqolada ko'krak qafasi rentgen va kompyuter tomografiyasi tasvirlaridan pnevmoniya, fibroz hamda erta bosqichdagi tugunli o'zgarishlarni avtomatik aniqlovchi ko'p masshtabli Vision Transformer (MedViT-UZ) modeli taklif etilgan. Shifokorlar uchun qaror qabul qilish shaffofligini ta'minlash maqsadida Grad-CAM++ izohlanuvchi sun'iy intellekt mexanizmi joriy etilib, AUC-ROC ko'rsatkichi 0,984 ga yetkazildi.",
          content: `1. Kirish
Radiologik tekshiruvlar hajmining yildan-yilga ortib borishi shifokor-radiologlar yuklamasini oshirib, erta bosqichdagi kichik patologik o'choqlarni ko'zdan qochirish xavfini yuzaga keltiradi. Shu bois klinik qarorlarni qo'llab-quvvatlovchi intellektual tizimlar yaratish zamonaviy tibbiy informatikaning dolzarb yo'nalishidir.

2. Tadqiqot materiallari va MedViT-UZ arxitekturasi
Tadqiqotda 18 500 ta anonimlashtirilgan va klinik tasdiqlangan rentgen hamda KT kesimlari to'plamidan foydalanildi. Tasvirlar CLAHE kontrast normallashtirish bosqichidan o'tkazilib, 16x16 o'lchamli patchlarga ajratildi. Lokal konvolyutsion kirish qatlami va Transformer bloklari global anatomik bog'liqliklarni bir vaqtda hisobga oladi.

3. Izohlanuvchanlik (Explainable AI) va klinik sinov
Model nafaqat tashxis ehtimolligini chiqaradi, balki Grad-CAM++ issiqlik xaritasi orqali shubhali o'pka segmentini vizual ajratib ko'rsatadi. Uch nafar mustaqil radiolog ishtirokidagi qiyosiy baholashda tashxis qo'yish vaqti 41 foizga qisqardi.

Xulosa
Ishlab chiqilgan dasturiy kompleks PACS tizimlari bilan DICOM standarti orqali integratsiyalashgan bo'lib, birlamchi skrining jarayonlari sifatini yangi bosqichga olib chiqadi.

Foydalanilgan adabiyotlar
1. Dosovitskiy A. et al. An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale // ICLR. - 2021.
2. Rahimov B.Sh., Alimova Z.R. Tibbiy tasvirlarga dastlabki ishlov berishning adaptiv usullari // Ilm-fan va Innovatsiya. - 2025. - № 3. - B. 12-19.`,
        },
        {
          title:
            "Tijorat banklarida kichik biznes subyektlari kredit qobiliyatini muqobil raqamli ma'lumotlar asosida skoring qilish",
          slug: "tijorat-banklarida-kichik-biznes-kredit-skoring-tizimi",
          type: PublicationType.MAQOLA,
          categorySlug: "iqtisodiyot",
          authors:
            "Ismoilov Farruxjon Anvarovich — Bank-moliya akademiyasi dotsenti, PhD; Nazarova Madina Rustam qizi — Toshkent davlat iqtisodiyot universiteti magistranti",
          pages: "16–26",
          sortOrder: 2,
          udk: "336.717:004.8",
          doi: "10.5281/ilm-fan.2026.2.02",
          views: 435,
          downloads: 189,
          publishedAt: new Date("2026-09-20T10:00:00Z"),
          keywords:
            "raqamli bank, kredit skoring, kichik biznes, fintex, risk-menejment, Gradient Boosting, NPL",
          abstract:
            "Maqolada kredit tarixi yetarli bo'lmagan kichik va o'rta tadbirkorlik subyektlarining to'lovga layoqatliligini baholashda onlayn-kassa aylanmalari, elektron hisobvaraq-fakturalar dinamikasi va soliq intizomi ko'rsatkichlariga asoslangan skoring modeli taklif etilgan. Model muammoli kreditlar (NPL) ulushini 2,3 foiz bandga pasaytirish imkonini beradi.",
          content: `1. Kirish
Kichik biznes subyektlarini tezkor moliyalashtirishda an'anaviy garovga asoslangan kreditlash mexanizmlari ko'p vaqt talab qiladi va tranzaksion xarajatlarni oshiradi.

2. Metodologiya va o'zgaruvchilar tanlovi
Modelda 24 ta moliyaviy va operatsion ko'rsatkich, jumladan mavsumiy pul tushumlari barqarorligi, kontragentlar diversifikatsiyasi hamda elektron to'lov tizimlaridagi faollik SHAP qiymatlari yordamida baholandi.

3. Amaliy natijalar
LightGBM va logistik regressiya ansambli asosida qurilgan skoring tizimi kredit arizasini ko'rib chiqish muddatini 5 ish kunidan 15 daqiqagacha qisqartirdi.

Xulosa
Ochiq bank (Open Banking) API interfeyslarini keng joriy etish moliyaviy inklyuzivlikni oshirishda muhim dastak bo'lib xizmat qiladi.`,
        },
        {
          title:
            "Orolbo'yi hududida sho'rlangan tuproqlar fitomelioratsiyasida galofit o'simliklar bioekologik xususiyatlarini baholash",
          slug: "orolboyi-shorlangan-tuproqlar-fitomelioratsiyasida-galofit-osimliklar",
          type: PublicationType.MAQOLA,
          categorySlug: "tabiiy-fanlar",
          authors:
            "Jumaniyozov Rashidbek Kengesbayevich — Qoraqalpoq davlat universiteti Ekologiya va tuproqshunoslik kafedrasi dotsenti, PhD; Bekmurodova Gulruxsor Otabekovna — O'zR FA Botanika instituti kichik ilmiy xodimi",
          pages: "27–36",
          sortOrder: 3,
          udk: "581.526.52:631.415.3",
          doi: "10.5281/ilm-fan.2026.2.03",
          views: 312,
          downloads: 132,
          publishedAt: new Date("2026-09-20T11:00:00Z"),
          keywords:
            "Orolbo'yi ekologiyasi, fitomelioratsiya, galofitlar, sho'rlangan tuproq, bioxilma-xillik, yashil qoplama",
          abstract:
            "Ushbu maqolada Orol dengizining qurigan tubi va unga tutash kuchli sho'rlangan maydonlarda mahalliy galofit o'simlik turlarining (Haloxylon aphyllum, Climacoptera lanata, Salsola orientalis) ildiz tizimi rivojlanishi hamda tuproq tuz rejimini barqarorlashtirish xususiyatlari 3 yillik monitoring asosida yoritilgan.",
          content: `1. Kirish
Orolbo'yi mintaqasida tuz-chang ko'chishining oldini olish va degradatsiyaga uchragan yerlar unumdorligini tiklash ekologik barqarorlikning ustuvor masalasidir.

2. Dala kuzatuvlari va laboratoriya tahlili
Tajriba uchastkalarida tuproqning 0-60 sm qatlamidagi quruq qoldiq, xlorid va sulfat ionlari miqdori vegetatsiya davrlari kesimida o'lchandi.

3. Natijalar muhokamasi
Aralash agrosenoz sxemasida ekilgan galofitlar uchinchi yilga kelib shamol erozion oqimini 68% ga kamaytirgani va gumus miqdorini 0,28% ga oshirgani qayd etildi.

Xulosa
Tavsiya etilgan fitomeliorativ texnologiya cho'l yaylovlari mahsuldorligini tiklashda yuqori ekologik va iqtisodiy samara beradi.`,
        },
        {
          title:
            "Zamonaviy o'zbek axborot texnologiyalari terminologiyasida neologizmlarni standartlashtirish tamoyillari",
          slug: "ozbek-axborot-texnologiyalari-terminologiyasida-neologizmlar",
          type: PublicationType.TEZIS,
          categorySlug: "filologiya",
          authors:
            "To'xtayeva Dilafruz Mamatqulovna — Farg'ona davlat universiteti O'zbek tilshunosligi kafedrasi katta o'qituvchisi, PhD",
          pages: "37–41",
          sortOrder: 4,
          udk: "811.512.133'373.43:004",
          doi: "10.5281/ilm-fan.2026.2.04",
          views: 278,
          downloads: 112,
          publishedAt: new Date("2026-09-20T12:00:00Z"),
          keywords:
            "terminologiya, neologizm, axborot texnologiyalari, kalkalash, ilmiy uslub, davlat tili",
          abstract:
            "Tezisda sun'iy intellekt, bulutli texnologiyalar va raqamli xavfsizlik sohalariga oid xalqaro atamalarning o'zbek tilida ifodalanish usullari, milliy muqobillarni tanlash mezonlari hamda o'quv va me'yoriy lug'atlarda birxillashtirish masalalari tahlil etilgan.",
          content: `1. Kirish
Axborot texnologiyalarining shiddatli rivoji har yili yuzlab yangi tushunchalarning ilmiy va kundalik muomalaga kirib kelishiga sabab bo'lmoqda.

2. Asosiy xulosalar va tavsiyalar
Atamalarni standartlashtirishda ichki so'z yasash imkoniyatlari bilan xalqaro baynalmilal birliklar o'rtasidagi semantik aniqlik mezoniga amal qilish lozimligi asoslab berildi.`,
        },
      ],
    },
  ];

  for (const issueSeed of issuesSeed) {
    // Generate SVG cover
    const coverFileName = `${issueSeed.slug}-muqova.svg`;
    const coverSvg = generateIssueCoverSvg({
      year: issueSeed.year,
      volume: issueSeed.volume,
      issueNumber: issueSeed.issueNumber,
      totalNumber: issueSeed.totalNumber,
      accentHex: issueSeed.accentHex,
      secondaryHex: issueSeed.secondaryHex,
      monthLabel: issueSeed.monthLabel,
    });
    await fs.writeFile(path.join(coversDir, coverFileName), coverSvg, "utf-8");

    // Generate Full Issue PDF
    const fullPdfFileName = `${issueSeed.slug}-toliq.pdf`;
    const fullPdfBytes = await generateFullIssuePdf({
      title: issueSeed.title,
      year: issueSeed.year,
      volume: issueSeed.volume,
      issueNumber: issueSeed.issueNumber,
      issn: issueSeed.issn,
      description: issueSeed.description,
      publications: issueSeed.publications.map((p) => ({
        title: p.title,
        authors: p.authors,
        pages: p.pages,
        type: p.type === PublicationType.MAQOLA ? "MAQOLA" : "TEZIS",
        abstract: p.abstract,
        doi: p.doi,
      })),
    });
    await fs.writeFile(path.join(pdfsDir, fullPdfFileName), fullPdfBytes);

    const createdIssue = await prisma.journalIssue.create({
      data: {
        title: issueSeed.title,
        slug: issueSeed.slug,
        year: issueSeed.year,
        volume: issueSeed.volume,
        issueNumber: issueSeed.issueNumber,
        issn: issueSeed.issn,
        description: issueSeed.description,
        coverImage: `/uploads/covers/${coverFileName}`,
        fullPdfUrl: `/uploads/pdfs/${fullPdfFileName}`,
        publishedAt: issueSeed.publishedAt,
        status: PublishStatus.PUBLISHED,
        downloads: issueSeed.downloads,
      },
    });

    for (const pub of issueSeed.publications) {
      const cat = categoryMap[pub.categorySlug];
      const pubPdfFileName = `${pub.slug}.pdf`;
      const pubPdfBytes = await generatePublicationPdf({
        title: pub.title,
        authors: pub.authors,
        abstract: pub.abstract,
        keywords: pub.keywords,
        content: pub.content,
        pages: pub.pages,
        udk: pub.udk,
        doi: pub.doi,
        issueTitle: issueSeed.title,
        categoryName: cat.name,
        typeLabel:
          pub.type === PublicationType.MAQOLA ? "Ilmiy maqola" : "Ilmiy tezis",
      });
      await fs.writeFile(path.join(pdfsDir, pubPdfFileName), pubPdfBytes);

      await prisma.publication.create({
        data: {
          title: pub.title,
          slug: pub.slug,
          type: pub.type,
          authors: pub.authors,
          abstract: pub.abstract,
          keywords: pub.keywords,
          content: pub.content,
          pdfUrl: `/uploads/pdfs/${pubPdfFileName}`,
          pages: pub.pages,
          sortOrder: pub.sortOrder,
          udk: pub.udk,
          doi: pub.doi,
          views: pub.views,
          downloads: pub.downloads,
          status: PublishStatus.PUBLISHED,
          publishedAt: pub.publishedAt,
          journalIssueId: createdIssue.id,
          categoryId: cat.id,
        },
      });
    }
  }

  console.log(
    "Namuna ma'lumotlar muvaffaqiyatli yaratildi: 6 ta yo'nalish, 3 ta jurnal soni, 11 ta maqola va tezis!"
  );
}

main()
  .catch((e) => {
    console.error("Seed xatoligi:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
