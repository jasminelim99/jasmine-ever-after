import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { business, businessWhatsappHref } from "@/lib/business";
import { Assessment } from "@/components/assessment/assessment";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.assessment.meta.title, description: dict.assessment.meta.description };
}

export default async function AssessmentPage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const a = dict.assessment;
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,var(--color-champagne-soft)_0%,transparent_60%),linear-gradient(180deg,var(--color-cream)_0%,var(--color-ivory)_70%,var(--color-champagne-soft)_100%)]">
      <div className="mx-auto max-w-[920px] px-5 lg:max-w-[1180px] pt-14 pb-24 sm:px-8 sm:pt-20 lg:pb-32">
        <div className="mb-10 text-center sm:mb-14">
          <p className="rise eyebrow eyebrow-center">{dict.eyebrows.assessment}</p>
          <h1 className="rise mt-5 text-[clamp(2.4rem,5.4vw,4rem)] leading-[1.04]">{a.title}</h1>
          <p className="rise rise-2 mx-auto mt-4 max-w-md text-[16px] text-muted">{a.line}</p>
        </div>
        <div className="rise rise-2">
          <Assessment
            a={a}
            locale={locale}
            businessNumber={business.whatsapp}
            privacyHref={href(locale, "/privacy")}
            plannerHref={href(locale, "/plan")}
            homeHref={href(locale)}
            contact={{ phone: business.phone, email: business.email, whatsappHref: businessWhatsappHref(dict.pages.contact.chatMessage), mailHref: business.mailHref }}
          />
        </div>
      </div>
    </section>
  );
}
