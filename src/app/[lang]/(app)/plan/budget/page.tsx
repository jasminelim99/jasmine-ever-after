import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import { BudgetView } from "@/components/planner/budget";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.features.budget.title} · ${dict.brand}`, robots: { index: false } };
}

export default function Page() {
  return <BudgetView />;
}
