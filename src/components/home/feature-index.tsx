import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { featureIds, href } from "@/i18n/paths";
import { FeatureIndexList } from "./feature-index-list";

/** The seven planning tools as an editorial index: a large numeral follows the line you're on. */
export function FeatureIndex({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const items = featureIds.map((id) => ({
    id,
    title: dict.features[id].title,
    line: dict.features[id].line,
    to: href(locale, `/features#${id}`),
  }));
  return (
    <section id="features" className="bg-paper">
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-36">
      <FeatureIndexList eyebrow={dict.eyebrows.features} title={dict.index.title} line={dict.index.line} items={items} />
      </div>
    </section>
  );
}
