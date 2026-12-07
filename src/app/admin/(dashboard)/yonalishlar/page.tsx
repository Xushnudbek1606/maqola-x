import { prisma } from "@/lib/prisma";
import { CategoriesManager } from "@/components/admin/CategoriesManager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { publications: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Ilmiy yo&apos;nalishlar boshqaruvi
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Jurnal sohalari va OAK ixtisoslik shifrlarini qo&apos;shish, tahrirlash hamda o&apos;chirish.
        </p>
      </div>

      <CategoriesManager initialCategories={categories} />
    </div>
  );
}
