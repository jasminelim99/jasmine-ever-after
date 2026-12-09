import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { Hero } from "@/components/home/hero";
import { FeatureIndex } from "@/components/home/feature-index";
import { Glance } from "@/components/home/glance";
import { HowItWorks } from "@/components/home/how-it-works";
import { Inspiration } from "@/components/home/inspiration";
import { AssessmentInvite } from "@/components/home/assessment-invite";
import { Vendors } from "@/components/home/vendors";
import { Assistant } from "@/components/home/assistant";
import { Pricing } from "@/components/home/pricing";
import { Closing } from "@/components/home/closing";

export default async function HomePage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <>
      <Hero locale={locale} dict={dict} />
      <AssessmentInvite locale={locale} dict={dict} />
      <FeatureIndex locale={locale} dict={dict} />
      <Glance locale={locale} dict={dict} />
      <HowItWorks dict={dict} />
      <Inspiration dict={dict} />
      <Vendors locale={locale} dict={dict} />
      <Assistant locale={locale} dict={dict} />
      <Pricing locale={locale} dict={dict} />
      <Closing locale={locale} dict={dict} />
    </>
  );
}
