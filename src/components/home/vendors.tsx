import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { VendorStrip } from "./vendor-strip";

export function Vendors({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const c = dict.vendors.categories;
  const items = [
    { key: "venues", label: c.venues, image: images.vendorVenues },
    { key: "photographers", label: c.photographers, image: images.vendorPhotographers },
    { key: "videographers", label: c.videographers, image: images.vendorVideographers },
    { key: "makeup", label: c.makeup, image: images.vendorMakeup },
    { key: "florists", label: c.florists, image: images.vendorFlorists },
    { key: "planners", label: c.planners, image: images.vendorPlanners },
    { key: "boutiques", label: c.boutiques, image: images.vendorBoutiques },
  ];
  return (
    <section id="vendors" className="bg-charcoal text-ivory">
      <div className="mx-auto max-w-[1320px] px-5 pt-24 pb-20 sm:px-8 lg:pt-32">
        <VendorStrip
          title={dict.vendors.title}
          line={dict.vendors.line}
          prev={dict.vendors.prev}
          next={dict.vendors.next}
          link={href(locale, "/features#vendors")}
          items={items}
        />
      </div>
    </section>
  );
}
