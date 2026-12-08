import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/ui/photo";

/**
 * Editorial split hero: the headline on warm ivory, the couple's portrait at full height beside it.
 * The photograph is shown as it is, with no tint or overlay.
 */
export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const h = dict.hero;
  return (
    <section className="relative bg-ivory lg:-mt-[76px] lg:grid lg:min-h-[100svh] lg:grid-cols-[minmax(0,1fr)_minmax(0,46%)]">
      <div className="relative aspect-[4/5] overflow-hidden bg-beige sm:aspect-[5/4] lg:order-2 lg:aspect-auto">
        <div className="unveil absolute inset-0">
          <Photo image={images.couple} alt={h.alt} sizes="(min-width: 1024px) 46vw, 100vw" eager className="sm:max-lg:!object-[50%_22%]" />
        </div>
      </div>

      <div className="flex items-center px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-20 lg:pt-[120px] lg:pr-16 lg:pb-16 lg:pl-[max(2rem,calc((100vw-1320px)/2+2rem))]">
        <div className="max-w-[640px]">
          <p className="rise text-[13px] tracking-[0.28em] text-muted uppercase">{dict.brand}</p>
          <h1 className="rise mt-6 text-mega text-brown">{h.title}</h1>
          <div aria-hidden="true" className="line-grow mt-8 h-px w-28 bg-brown/35 sm:mt-10" />
          <p className="rise rise-2 mt-6 max-w-[28rem] text-[17px] leading-relaxed text-muted sm:text-[19px]">{h.subtitle}</p>
          <div className="rise rise-3 mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <ButtonLink href={href(locale, "/plan")} className="group">
              {h.primary}
              <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1" />
            </ButtonLink>
            <ButtonLink href={href(locale, "/features")} variant="quiet">
              {h.secondary}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
