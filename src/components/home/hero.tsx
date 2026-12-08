import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/ui/photo";

/**
 * Full-bleed cinematic hero. The photograph is mirrored so the bride stands to the right
 * and the oversized headline rests on the bright, airy side of the frame.
 */
export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const h = dict.hero;
  return (
    <section className="relative isolate -mt-[76px] flex min-h-[100svh] overflow-hidden bg-ivory">
      <div className="unveil absolute inset-0 -scale-x-100">
        <Photo image={images.hero} alt={h.alt} sizes="100vw" eager className="max-lg:!object-[38%_30%]" />
      </div>
      {/* Soft ivory light so the type reads without darkening the photograph */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(247_243_236/0.94)_0%,rgb(247_243_236/0.72)_30%,rgb(247_243_236/0.12)_56%,transparent_70%)] lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[64%] bg-[linear-gradient(0deg,var(--color-ivory)_34%,rgb(247_243_236/0.78)_62%,transparent)] lg:hidden"
      />

      <div className="relative mx-auto flex w-full max-w-[1320px] items-end px-5 pt-[140px] pb-14 sm:px-8 sm:pb-20 lg:items-center lg:pb-16">
        <div className="max-w-[680px]">
          <h1 className="rise text-mega text-brown">{h.title}</h1>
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
