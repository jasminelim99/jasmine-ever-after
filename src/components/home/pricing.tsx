import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { businessWhatsappHref } from "@/lib/business";
import { publishedPackages } from "@/lib/packages/catalogue";
import { formatRM } from "@/lib/packages/types";
import { ButtonLink, buttonBase, buttonStyles } from "@/components/ui/button-link";

/** The owner's packages and prices (editable in admin), and how to buy: in person at the store. */
export async function Pricing({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const p = dict.pricing;
  const packages = await publishedPackages();
  return (
    <section id="pricing" className="scroll-mt-20 bg-[linear-gradient(180deg,var(--color-paper)_0%,var(--color-cream)_100%)]">
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-36">
        <div className="text-center">
          <p className="reveal eyebrow eyebrow-center">{dict.eyebrows.pricing}</p>
          <h2 className="reveal mx-auto mt-5 max-w-4xl text-display">{p.title}</h2>
          <p className="reveal mx-auto mt-6 max-w-lg text-[17px] text-muted">{p.line}</p>
        </div>

        <div className="reveal mx-auto mt-16 max-w-5xl">
          {packages && packages.length > 0 ? (
            <ul className={packages.length > 1 ? "grid gap-5 md:grid-cols-2" : "mx-auto grid max-w-md"}>
              {packages.map((pkg, i) => (
                <li
                  key={pkg.id}
                  className="relative overflow-hidden rounded-card border border-line bg-paper p-8 shadow-paper sm:p-10"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,var(--color-gold),var(--color-brown))] opacity-70" />
                  <p className="flex items-baseline justify-between gap-4">
                    <span className="text-[12px] font-medium tracking-[0.16em] text-muted uppercase">{pkg.name[locale]}</span>
                    <span aria-hidden="true" className="font-serif text-[26px] leading-none text-gold lining-nums">{String(i + 1).padStart(2, "0")}</span>
                  </p>
                  <p className="mt-8 font-serif text-[clamp(3rem,6vw,4.4rem)] leading-none lining-nums">{formatRM(pkg.price)}</p>
                  <p className="mt-3 text-[14px] text-muted">{p.currency}</p>
                  <p className="mt-8 rounded-soft bg-champagne-soft px-4 py-3 text-[14px] leading-relaxed text-brown">{p.details}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mx-auto max-w-md rounded-card border border-line bg-paper p-8 text-center text-[17px] text-muted shadow-paper">{p.unavailable}</p>
          )}

          <div className="mt-5 rounded-card border border-gold/30 bg-[linear-gradient(135deg,var(--color-champagne-soft)_0%,var(--color-cream)_60%,var(--color-paper)_100%)] p-8 sm:p-10">
            <h3 className="font-sans text-[12px] font-medium tracking-[0.16em] text-muted uppercase">{p.how}</h3>
            <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {p.steps.map((step, i) => (
                <li key={step} className="border-t border-gold/40 pt-4">
                  <span aria-hidden="true" className="font-serif text-[24px] leading-none text-gold lining-nums">{String(i + 1).padStart(2, "0")}</span>
                  <p className="mt-3 text-[15px] leading-relaxed text-brown">{step}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-col gap-5 border-t border-line pt-7 lg:flex-row lg:items-center lg:justify-between">
              <p className="max-w-xl text-[14px] leading-relaxed text-muted">{p.inStore}</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={businessWhatsappHref(dict.pages.contact.chatMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${buttonBase} ${buttonStyles.solid} px-8`}
                >
                  {p.cta}
                </a>
                <ButtonLink href={href(locale, "/contact")} variant="outline">
                  {p.visit}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
