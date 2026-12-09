import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { featureIds } from "@/i18n/paths";

export default async function SiteLayout({ children }: LayoutProps<"/[lang]">) {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const features = featureIds.map((id) => ({ id, title: dict.features[id].title, line: dict.features[id].line }));
  return (
    <>
      <SiteHeader
        locale={locale}
        labels={{ ...dict.nav, brand: dict.brand }}
        features={features}
        assessment={{ title: dict.footer.assessment, line: dict.assessment.invite.time }}
      />
      <main>{children}</main>
      <SiteFooter locale={locale} dict={dict} />
    </>
  );
}
