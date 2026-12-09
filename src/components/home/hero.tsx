import { Fragment } from "react";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/ui/photo";

/**
 * Editorial hero.
 * Phone and tablet: a framed portrait above the headline, sized so the headline, one sentence
 * and the assessment button all sit in the first screen. Desktop: headline on ivory, the couple's
 * portrait at full height beside it. The photograph is never tinted.
 */
export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const h = dict.hero;
  const zh = locale === "zh";
  return (
    <section className="relative bg-[linear-gradient(180deg,var(--color-ivory),var(--color-cream))] lg:-mt-[76px] lg:grid lg:min-h-[100svh] lg:grid-cols-[minmax(0,1fr)_minmax(0,46%)] lg:bg-ivory">
      <div className="px-4 pt-2 sm:px-8 sm:pt-4 lg:order-2 lg:p-0">
        <div className="relative h-[34svh] min-h-[220px] overflow-hidden rounded-[1.5rem] bg-beige sm:h-[42svh] lg:h-full lg:rounded-none">
          <div className="unveil absolute inset-0">
            <Photo image={images.couple} alt={h.alt} sizes="(min-width: 1024px) 46vw, 100vw" eager className="max-lg:!object-[50%_24%]" />
          </div>
        </div>
      </div>

      <div className="flex items-center px-5 pt-7 pb-12 sm:px-8 sm:pt-10 sm:pb-16 lg:pt-[120px] lg:pr-16 lg:pb-16 lg:pl-[max(2rem,calc((100vw-1320px)/2+2rem))]">
        <div className="max-w-[640px]">
          <p className="rise eyebrow hidden lg:inline-flex">{dict.brand}</p>
          <h1
            className={
              zh
                ? "rise text-[clamp(2.9rem,6.4vw,6.4rem)] text-brown lg:mt-7"
                : "rise text-[clamp(3.1rem,9vw,8.6rem)] leading-[0.92] text-brown lg:mt-7"
            }
          >
            {h.titleParts.map((part, i) => (
              <Fragment key={part}>
                {i > 0 && !zh ? " " : null}
                <span className={zh ? "inline-block" : undefined}>{part}</span>
              </Fragment>
            ))}
          </h1>
          <div aria-hidden="true" className="line-grow mt-8 hidden h-px w-28 bg-brown/35 sm:mt-10 lg:block" />
          <p className="rise rise-2 mt-4 max-w-[28rem] text-[16px] leading-relaxed text-pretty text-muted sm:mt-6 sm:text-[19px]">{h.subtitle}</p>
          <div className="rise rise-3 mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 sm:mt-10">
            <ButtonLink href={href(locale, "/assessment")} className="group">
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
