import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Inspiration } from "@/components/home/inspiration";
import { BrandSwan } from "@/components/home/brand-swan";
import { AssessmentInvite } from "@/components/home/assessment-invite";
import { Pricing } from "@/components/home/pricing";
import { Closing } from "@/components/home/closing";

export default async function HomePage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <>
      <Hero locale={locale} dict={dict} />
      <AssessmentInvite locale={locale} dict={dict} />
      <HowItWorks dict={dict} />
      <BrandSwan dict={dict} />
      <Inspiration dict={dict} />
      <Pricing locale={locale} dict={dict} />
      <Closing locale={locale} dict={dict} />
    </>
  );
}
