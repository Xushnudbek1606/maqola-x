import type { Metadata } from "next";
import { PublicationsCatalogView } from "@/components/PublicationsCatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Qidiruv natijalari",
  description: "Jurnal maqolalari va tezislari bo'yicha kengaytirilgan qidiruv.",
};

export default async function GlobalSearchPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    year?: string;
    issue?: string;
    type?: string;
  }>;
}) {
  const params = await searchParams;

  return (
    <PublicationsCatalogView
      basePath="/qidiruv"
      badgeText="Yagona qidiruv tizimi"
      heading="Ilmiy nashrlarni qidirish"
      subheading="Portalda e'lon qilingan barcha ilmiy maqolalar, tezislar va konferensiya materiallari bo'yicha yagona qidiruv."
      searchParams={params}
    />
  );
}
