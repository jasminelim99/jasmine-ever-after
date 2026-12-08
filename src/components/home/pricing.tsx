import { Check } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { pricing } from "@/lib/pricing";
import { formatMoney } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button-link";

/** One statement, one offer. */
export function Pricing({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const p = dict.pricing;
  const price = pricing.lifetime.amount === null ? null : formatMoney(pricing.lifetime.amount, locale, pricing.lifetime.currency);
  return (
    <section id="pricing" className="bg-paper">
      <div className="mx-auto max-w-[1320px] px-5 py-24 text-center sm:px-8 lg:py-36">
      <p className="reveal eyebrow eyebrow-center">{dict.eyebrows.pricing}</p>
      <h2 className="reveal mx-auto mt-5 max-w-4xl text-display">{p.title}</h2>
      <p className="reveal mx-auto mt-6 max-w-md text-[17px] text-muted">{p.line}</p>

      <div className="reveal mx-auto mt-16 grid max-w-5xl overflow-hidden rounded-card border border-line bg-paper text-left shadow-paper md:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col justify-between gap-10 bg-beige/60 p-8 sm:p-12">
          <div>
            <p className="text-[14px] text-muted">{p.plan}</p>
            <p className="mt-4 font-serif text-[40px] leading-[1.05] sm:text-[46px]">{price ?? p.priceSoon}</p>
            {price && <p className="mt-2 text-[14px] text-muted">{p.once}</p>}
          </div>
          <ButtonLink href={href(locale, "/plan")} className="w-full sm:w-auto sm:self-start">
            {p.cta}
          </ButtonLink>
        </div>
        <div className="p-8 sm:p-12">
          <ul className="space-y-5">
            {p.includes.map((item) => (
              <li key={item} className="flex gap-4 text-[16px]">
                <Check size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-10 border-t border-line pt-6 text-[13px] leading-relaxed text-muted">{p.aiNote}</p>
        </div>
      </div>
      </div>
    </section>
  );
}
