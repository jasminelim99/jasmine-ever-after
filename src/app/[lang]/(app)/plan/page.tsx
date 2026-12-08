import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import { Dashboard } from "@/components/planner/dashboard";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.features.dashboard.title} · ${dict.brand}`, robots: { index: false } };
}

export default function Page() {
  return <Dashboard />;
}
