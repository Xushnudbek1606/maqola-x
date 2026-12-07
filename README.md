# Ilm-fan va Innovatsiya Jurnali (`maqola-x.uz`)

Zamonaviy xalqaro ilmiy jurnallar (Springer, ScienceDirect, OJS) uslubida yaratilgan, o'zbek tilidagi (lotin alifbosida) ilmiy jurnal, maqolalar va konferensiya tezislari portali.

## Texnologiyalar
- **Next.js 15 (App Router)** + **TypeScript**
- **Tailwind CSS** (Light/Dark rejim) + **Lucide React**
- **Prisma ORM (v6)** + **SQLite** (PostgreSQL / Supabase'ga tayyor)
- **PDF va rasm yuklash:** `/public/uploads/{covers,pdfs}`
- **Xavfsiz Admin panel:** `.env` orqali boshqariladigan login/parol va `HttpOnly` HMAC sessiyasi

## Ishga tushirish

```bash
# 1. Paketlarni o'rnatish
npm install

# 2. Ma'lumotlar bazasi migratsiyasi va namuna ma'lumotlarni yuklash
npm run db:setup

# 3. Dasturni ishga tushirish
npm run dev
```

Sayt `http://localhost:3000` manzilida ochiladi.

## Admin panelga kirish (`/admin/login`)
- **Login:** `admin`
- **Parol:** `IlmFan2026!`
*(Ushbu qiymatlarni `.env` faylidagi `ADMIN_USERNAME` va `ADMIN_PASSWORD` orqali istalgan vaqtda o'zgartirish mumkin).*

## PostgreSQL / Supabase'ga o'tkazish
1. `prisma/schema.prisma` faylidagi `datasource db` blokida `provider = "sqlite"` qiymatini `provider = "postgresql"` ga o'zgartiring.
2. `.env` faylida `DATABASE_URL="postgresql://..."` ulanish satrini kiriting.
3. `npx prisma migrate dev` buyrug'ini ishga tushiring.
