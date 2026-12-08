import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import { GuestsView } from "@/components/planner/guests";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.features.guests.title} · ${dict.brand}`, robots: { index: false } };
}

export default function Page() {
  return <GuestsView />;
}
