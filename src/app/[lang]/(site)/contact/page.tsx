import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { business, businessWhatsappHref } from "@/lib/business";
import { ButtonLink, buttonBase, buttonStyles } from "@/components/ui/button-link";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.pages.contact.title} · ${dict.brand}` };
}

export default async function ContactPage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const c = dict.pages.contact;
  const card = "flex flex-col rounded-card border border-line bg-paper p-7 shadow-paper sm:p-8";
  const icon = "flex size-11 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--color-champagne),var(--color-champagne-soft))] text-brown ring-1 ring-gold/40";
  const label = "mt-6 text-[12px] font-medium tracking-[0.14em] text-muted uppercase";
  return (
    <section className="bg-[radial-gradient(ellipse_at_top,var(--color-champagne-soft)_0%,transparent_60%),linear-gradient(180deg,var(--color-cream)_0%,var(--color-ivory)_100%)]">
      <div className="mx-auto max-w-[1120px] px-5 pt-16 pb-24 sm:px-8 sm:pt-24 lg:pb-32">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="rise text-h2">{c.title}</h1>
          <div aria-hidden="true" className="rise rise-2 mx-auto mt-6 h-px w-16 bg-gold" />
          <p className="rise rise-2 mt-6 text-[17px] leading-relaxed text-muted">{c.line}</p>
        </div>

        <div className="rise rise-3 mt-14 grid gap-5 md:grid-cols-3">
          <div className={card}>
            <span aria-hidden="true" className={icon}>
              <MessageCircle size={19} strokeWidth={1.4} />
            </span>
            <h2 className={label}>{c.whatsapp}</h2>
            <p className="mt-2 font-serif text-[28px] leading-tight lining-nums">
              <a href={business.telHref} className="ink-link">{business.phone}</a>
            </p>
            <span className="flex-1" />
            <a
              href={businessWhatsappHref(c.chatMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonBase} ${buttonStyles.solid} mt-8 w-full px-6`}
            >
              {c.chat}
              <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
            </a>
          </div>
          <div className={card}>
            <span aria-hidden="true" className={icon}>
              <Mail size={19} strokeWidth={1.4} />
            </span>
            <h2 className={label}>{c.email}</h2>
            <p className="mt-2 text-[18px] leading-snug break-all">
              <a href={business.mailHref} className="ink-link">{business.email}</a>
            </p>
            <span className="flex-1" />
            <a href={business.mailHref} className={`${buttonBase} ${buttonStyles.outline} mt-8 w-full px-6`}>
              {c.write}
            </a>
          </div>
          <div className={card}>
            <span aria-hidden="true" className={icon}>
              <MapPin size={19} strokeWidth={1.4} />
            </span>
            <h2 className={label}>{c.address}</h2>
            <address className="mt-2 text-[18px] leading-snug not-italic">{business.address[locale]}</address>
            <p className="mt-4 text-[14px] leading-relaxed text-muted">{c.visitNote}</p>
            <span className="flex-1" />
            <p className="mt-6 rounded-soft bg-champagne-soft px-4 py-3 text-[14px] leading-relaxed text-brown">{c.storeNote}</p>
          </div>
        </div>

        <div className="rise rise-3 mt-5 flex flex-col items-start justify-between gap-6 rounded-card border border-gold/30 bg-[linear-gradient(135deg,var(--color-champagne-soft)_0%,var(--color-cream)_60%,var(--color-paper)_100%)] p-7 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="font-serif text-[30px] leading-tight">{c.assessmentTitle}</h2>
            <p className="mt-2 text-[16px] leading-relaxed text-muted">{c.assessmentLine}</p>
          </div>
          <ButtonLink href={href(locale, "/assessment")} variant="outline" className="shrink-0">
            {c.assessmentCta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
