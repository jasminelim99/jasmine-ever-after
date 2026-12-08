import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import { VendorsView } from "@/components/planner/vendors";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.features.vendors.title} · ${dict.brand}`, robots: { index: false } };
}

export default function Page() {
  return <VendorsView />;
}
