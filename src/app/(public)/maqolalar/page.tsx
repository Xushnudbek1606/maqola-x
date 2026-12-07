import type { Metadata } from "next";
import { PublicationType } from "@prisma/client";
import { PublicationsCatalogView } from "@/components/PublicationsCatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ilmiy maqolalar ro'yxati",
  description: "Barcha taqrizdan o'tgan va chop etilgan ilmiy maqolalar arxivi.",
};

export default async function ArticlesListPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    year?: string;
    issue?: string;
  }>;
}) {
  const params = await searchParams;

  return (
    <PublicationsCatalogView
      basePath="/maqolalar"
      badgeText="Ilmiy maqolalar katalogi"
      heading="Ilmiy maqolalar"
      subheading="Jurnal sonlarida chop etilgan barcha ilmiy-tahliliy maqolalarni yo'nalish, yil, jurnal soni yoki kalit so'zlar bo'yicha saralang."
      fixedTypes={[PublicationType.MAQOLA]}
      searchParams={params}
    />
  );
}
