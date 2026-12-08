import { Check } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { pricing } from "@/lib/pricing";
import { formatMoney } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button-link";

export function Pricing({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const p = dict.pricing;
  const price = pricing.lifetime.amount;
  return (
    <section id="pricing" className="bg-cream">
      <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:py-32">
        <div className="reveal">
          <h2 className="text-display max-w-[11ch]">{p.title}</h2>
          <p className="mt-6 max-w-[26rem] text-[17px] text-brown">{p.line}</p>
        </div>
        <div className="reveal rounded-[1.75rem] border border-line bg-ivory p-8 shadow-soft sm:p-12">
          <p className="text-[14px] font-semibold text-brown">{p.plan}</p>
          <p className="mt-4 font-serif text-[clamp(2.2rem,4vw,3.2rem)] leading-none">
            {price === null ? p.priceSoon : formatMoney(price, locale, pricing.lifetime.currency)}
          </p>
          {price !== null && <p className="mt-2 text-[14px] text-brown">{p.once}</p>}
          <ul className="mt-8 space-y-3">
            {p.includes.map((item) => (
              <li key={item} className="flex gap-3 text-[16px]">
                <Check size={18} strokeWidth={1.5} className="mt-1 shrink-0 text-brown" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-8 border-t border-line pt-5 text-[13px] leading-relaxed text-brown">{p.aiNote}</p>
          <ButtonLink href={href(locale, "/signup")} className="mt-8 w-full">
            {p.cta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
