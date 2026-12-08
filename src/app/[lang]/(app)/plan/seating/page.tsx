import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import { SeatingView } from "@/components/planner/seating";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.features.seating.title} · ${dict.brand}`, robots: { index: false } };
}

export default function Page() {
  return <SeatingView />;
}
