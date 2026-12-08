import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { PlannerProvider } from "@/components/planner/context";
import { PlannerShell } from "@/components/planner/shell";

export default async function PlannerLayout({ children }: { children: React.ReactNode }) {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <PlannerProvider locale={locale} t={{ app: dict.app, features: dict.features, brand: dict.brand, nav: dict.nav }}>
      <PlannerShell>{children}</PlannerShell>
    </PlannerProvider>
  );
}
