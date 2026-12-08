import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { VendorStrip } from "./vendor-strip";

export function Vendors({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const v = dict.vendors;
  const items = [
    { key: "venues", image: images.vendorVenues },
    { key: "photographers", image: images.vendorPhotographers },
    { key: "videographers", image: images.vendorVideographers },
    { key: "makeup", image: images.vendorMakeup },
    { key: "florists", image: images.vendorFlorists },
    { key: "planners", image: images.vendorPlanners },
    { key: "boutiques", image: images.vendorBoutiques },
  ] as const;
  return (
    <section id="vendors" className="overflow-hidden bg-beige py-24 lg:py-36">
      <VendorStrip
        title={v.title}
        line={v.line}
        prev={v.prev}
        next={v.next}
        link={href(locale, "/features#vendors")}
        items={items.map((i) => ({ key: i.key, label: v.categories[i.key], alt: v.alts[i.key], image: i.image }))}
      />
    </section>
  );
}
