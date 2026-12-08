import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/ui/photo";

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const h = dict.hero;
  return (
    <section className="relative isolate overflow-hidden">
      {/* Photograph: top band on phones, right side bleeding to the edge on larger screens */}
      <div className="relative h-[52svh] min-h-[340px] overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[56%]">
        <div className="settle absolute inset-0">
          <Photo image={images.hero} alt={h.alt} sizes="(min-width: 1024px) 56vw, 100vw" eager />
        </div>
        <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,var(--color-ivory)_0%,rgb(248_245_240/0.6)_14%,transparent_34%)] lg:block" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(0deg,var(--color-ivory),transparent)] lg:hidden" />
      </div>

      <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:flex lg:min-h-[min(88svh,820px)] lg:items-center">
        <div className="-mt-10 pb-14 lg:mt-0 lg:max-w-[520px] lg:py-28">
          <h1 className="rise text-display text-charcoal">{h.title}</h1>
          <div aria-hidden="true" className="rise rise-2 mt-7 h-px w-16 bg-taupe" />
          <p className="rise rise-2 mt-6 max-w-[30rem] text-[17px] leading-relaxed text-brown sm:text-[18px]">{h.subtitle}</p>
          <div className="rise rise-3 mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink href={href(locale, "/signup")}>
              {h.primary}
              <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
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
