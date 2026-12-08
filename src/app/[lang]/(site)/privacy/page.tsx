import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { business } from "@/lib/business";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.pages.privacy.title} · ${dict.brand}` };
}

type Section = { title: string; body: string[]; list?: string[]; review?: string };

export default async function PrivacyPage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const p = dict.pages.privacy;
  const sections = p.sections as Section[];
  return (
    <section className="bg-[radial-gradient(ellipse_at_top,var(--color-champagne-soft)_0%,transparent_55%)]">
      <div className="mx-auto max-w-[820px] px-5 pt-20 pb-28 sm:px-8 lg:pt-28">
        <h1 className="rise text-h2">{p.title}</h1>
        <p className="rise rise-2 mt-4 text-[14px] text-muted">{p.status}</p>
        <div aria-hidden="true" className="rise rise-2 mt-6 h-px w-16 bg-gold" />

        <p className="rise rise-2 mt-8 rounded-soft border border-dashed border-gold/60 bg-paper/70 px-5 py-4 text-[14px] leading-relaxed text-muted">
          {p.reviewNote}
        </p>

        <blockquote className="rise rise-3 mt-8 rounded-card border border-gold/30 bg-[linear-gradient(135deg,var(--color-champagne-soft)_0%,var(--color-cream)_60%,var(--color-paper)_100%)] p-7 font-serif text-[clamp(1.3rem,2.4vw,1.6rem)] leading-snug text-brown sm:p-9">
          {p.statement}
        </blockquote>

        <div className="mt-14 space-y-12">
          {sections.map((s, i) => (
            <section key={s.title} aria-labelledby={`privacy-${i}`}>
              <h2 id={`privacy-${i}`} className="flex items-baseline gap-4 text-[clamp(1.6rem,3vw,2rem)] leading-tight">
                <span aria-hidden="true" className="font-serif text-[18px] text-gold lining-nums">{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </h2>
              <div className="mt-4 space-y-4 text-[16px] leading-relaxed text-muted">
                {s.body.map((b) => (
                  <p key={b}>{b}</p>
                ))}
                {s.list && (
                  <ul className="space-y-3">
                    {s.list.map((item) => (
                      <li key={item} className="relative pl-5 before:absolute before:top-[0.7em] before:left-0 before:size-1.5 before:rounded-full before:bg-gold">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
                {s.review && (
                  <p className="rounded-soft bg-champagne-soft px-4 py-3 text-[14px] text-brown">
                    <span className="mr-2 inline-flex rounded-full border border-gold/60 px-2.5 py-0.5 text-[12px] font-medium">{p.review}</span>
                    {s.review}
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>

        <section aria-labelledby="privacy-contact" className="mt-16 rounded-card border border-line bg-paper p-7 shadow-paper sm:p-9">
          <h2 id="privacy-contact" className="text-[clamp(1.6rem,3vw,2rem)] leading-tight">{p.contactTitle}</h2>
          <p className="mt-3 text-[16px] text-muted">{p.contactLine}</p>
          <ul className="mt-4 space-y-1 text-[16px]">
            <li>
              <a href={business.mailHref} className="ink-link break-all">{business.email}</a>
            </li>
            <li className="lining-nums">
              WhatsApp <a href={business.telHref} className="ink-link">{business.phone}</a>
            </li>
            <li className="text-muted">
              <address className="not-italic">{business.address[locale]}</address>
            </li>
          </ul>
        </section>
      </div>
    </section>
  );
}
