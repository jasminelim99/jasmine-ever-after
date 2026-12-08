import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { images } from "@/lib/images";
import { Photo } from "@/components/ui/photo";
import { JournalPage } from "./journal-page";

/** An open wedding journal: the couple on the left page, their plan on the right. */
export function Glance({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const g = dict.glance;
  return (
    <section className="bg-beige py-24 lg:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 className="reveal max-w-xl text-h2">{g.title}</h2>
          <p className="reveal max-w-xs text-[17px] text-muted">{g.line}</p>
        </div>

        <div className="reveal relative mt-14 grid overflow-hidden rounded-[10px] bg-paper shadow-float lg:mt-20 lg:grid-cols-[0.92fr_1fr]">
          <div className="relative min-h-[420px] sm:min-h-[520px]">
            <Photo image={images.couple} alt={g.alt} sizes="(min-width: 1024px) 45vw, 100vw" />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(0deg,rgb(81_68_59/0.55),transparent)]" />
            <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10">
              <p className="font-serif text-[44px] leading-none text-ivory sm:text-[56px]">{g.couple}</p>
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
