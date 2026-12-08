import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import { AssistantView } from "@/components/planner/assistant";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.features.assistant.title} · ${dict.brand}`, robots: { index: false } };
}

export default function Page() {
  return <AssistantView />;
}
