import type { Metadata } from "next";
import { PublicationType } from "@prisma/client";
import { PublicationsCatalogView } from "@/components/PublicationsCatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tezislar va anjuman materiallari",
  description: "Ilmiy va amaliy konferensiya tezislari katalogi.",
};

export default async function ThesesListPage({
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
      basePath="/tezislar"
      badgeText="Konferensiya va ilmiy tezislar"
      heading="Tezislar arxivi"
      subheading="Respublika va xalqaro ilmiy-amaliy anjumanlar tezislari hamda qisqa ilmiy axborotlar to'plami."
      fixedTypes={[PublicationType.TEZIS, PublicationType.KONFERENSIYA]}
      searchParams={params}
    />
  );
}
