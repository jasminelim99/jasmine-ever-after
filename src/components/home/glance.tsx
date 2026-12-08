import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { JournalPage } from "./journal-page";

/** A miniature of the planner's dashboard, with a clearly labelled sample wedding. */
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

        <div className="reveal mt-14 lg:mt-20">
          <JournalPage locale={locale} labels={g} dash={dict.app.dashboard} />
        </div>
      </div>
    </section>
  );
}
