import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { images } from "@/lib/images";
import { Photo } from "@/components/ui/photo";
import { JournalPage } from "./journal-page";

/** An open wedding journal: their reception on the left page, their plan on the right. */
export function Glance({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const g = dict.glance;
  return (
    <section className="bg-champagne-soft py-24 lg:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="reveal">
          <p className="eyebrow">{dict.eyebrows.glance}</p>
          <h2 className="mt-5 max-w-xl text-h2">{g.title}</h2>
        </div>
          <p className="reveal max-w-xs text-[17px] text-muted">{g.line}</p>
        </div>

        <div className="reveal relative mt-14 grid overflow-hidden rounded-[10px] bg-paper shadow-float lg:mt-20 lg:grid-cols-[0.92fr_1fr]">
          <div className="relative min-h-[420px] sm:min-h-[520px]">
            <Photo image={images.reception} alt={g.alt} sizes="(min-width: 1024px) 45vw, 100vw" />
            {/* A paper name card resting on the table: no tint over the photograph */}
            <div className="absolute bottom-6 left-6 rounded-soft bg-paper/92 px-6 py-4 shadow-paper sm:bottom-9 sm:left-9 sm:px-8 sm:py-5">
              <p className="font-serif text-[34px] leading-none sm:text-[44px]">{g.couple}</p>
            </div>
          </div>
          {/* The spine of the book */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[47.9%] hidden w-14 bg-[linear-gradient(90deg,rgb(81_68_59/0.10),transparent)] lg:block" />
          <JournalPage locale={locale} labels={g} />
        </div>
      </div>
    </section>
  );
}
