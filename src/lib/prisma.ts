import { PrismaClient } from "@prisma/client";
import * as fs from "node:fs";
import * as path from "node:path";

function resolveDatabaseUrl(): string {
  const rawEnvUrl = process.env.DATABASE_URL?.trim();
  const isServerlessReadOnly = Boolean(
    process.env.NETLIFY ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.VERCEL
  );

  // PostgreSQL / Supabase kabi tashqi ma'lumotlar bazasi ulangan bo'lsa aynan o'zini qaytaramiz
  if (rawEnvUrl && !rawEnvUrl.startsWith("file:")) {
    return rawEnvUrl;
  }

  const candidates = [
    path.join(process.cwd(), "prisma", "dev.db"),
    path.join(process.cwd(), "dev.db"),
  ];
  const existingLocalDb = candidates.find((p) => fs.existsSync(p));

  // Serverless (Netlify/Vercel/Lambda) muhitida /var/task faqat o'qish uchun bo'lgani sababli /tmp ga nusxalaymiz
  if (isServerlessReadOnly) {
    const tmpDbPath = "/tmp/dev.db";
    try {
      if (!fs.existsSync(tmpDbPath) && existingLocalDb) {
        fs.copyFileSync(existingLocalDb, tmpDbPath);
      }
      if (fs.existsSync(tmpDbPath)) {
        return `file:${tmpDbPath}`;
      }
    } catch (err) {
      console.warn("SQLite /tmp nusxalash ogohlantirishi:", err);
    }
  }

  // Render.com, VPS yoki lokal serverda DATABASE_URL o'rnatilmagan bo'lsa ham aniq prisma/dev.db manzilini qaytaramiz
  if (existingLocalDb) {
    return `file:${existingLocalDb}`;
  }

  return rawEnvUrl || `file:${path.join(process.cwd(), "prisma", "dev.db")}`;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: resolveDatabaseUrl(),
      },
    },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
