import type { Metadata } from "next";
import { getDictionary } from "@/i18n/dictionaries";
import { SettingsView } from "@/components/planner/settings";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.app.nav.settings} · ${dict.brand}`, robots: { index: false } };
}

export default function Page() {
  return <SettingsView />;
}
