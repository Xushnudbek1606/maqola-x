import { execSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";

const rootDir = process.cwd();
const schemaPath = path.join(rootDir, "prisma", "schema.prisma");

if (!fs.existsSync(schemaPath)) {
  console.error(
    "Xatolik: prisma/schema.prisma topilmadi! Fayl Git repozitoriyasiga qo'shilganiga ishonch hosil qiling."
  );
  process.exit(1);
}

const env = {
  ...process.env,
  DATABASE_URL: process.env.DATABASE_URL || "file:./dev.db",
};

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: "inherit", env });
}

// 1. Prisma Client generatsiya qilish
run("npx prisma generate --schema=./prisma/schema.prisma");

// 2. Agar SQLite ishlatilayotgan bo'lsa va dev.db hali mavjud bo'lmasa (masalan Netlify build paytida),
// migratsiyani qo'llab, boshlang'ich namuna ma'lumotlar va PDF/muqovalarni yaratamiz.
if (env.DATABASE_URL.startsWith("file:")) {
  const sqliteFile = path.join(rootDir, "prisma", "dev.db");
  if (!fs.existsSync(sqliteFile)) {
    console.log(
      "SQLite baza fayli topilmadi (yangi server muhiti). Migratsiya va namuna ma'lumotlar yaratilmoqda..."
    );
    run("npx prisma migrate deploy --schema=./prisma/schema.prisma");
    run("npx tsx prisma/seed.ts");
  }
}
