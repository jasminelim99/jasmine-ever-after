import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import { ChecklistView } from "@/components/planner/checklist";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.features.checklist.title} · ${dict.brand}`, robots: { index: false } };
}

export default function Page() {
  return <ChecklistView />;
}
