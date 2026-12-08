import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { featureIds, href } from "@/i18n/paths";
import { FeatureIcon } from "@/components/feature-icon";

/** Six refined shortcuts, overlapping the foot of the hero on large screens. */
export function QuickAccess({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section aria-label={dict.nav.features} className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-8 lg:-mt-16">
      <ul className="grid grid-cols-3 overflow-hidden rounded-card border border-line bg-ivory/95 shadow-soft backdrop-blur lg:grid-cols-6">
        {featureIds.map((id, i) => (
          <li
            key={id}
            className={[
              "border-line",
              i % 3 !== 2 ? "border-r" : "",
              i < 3 ? "border-b lg:border-b-0" : "",
              i === 2 ? "lg:border-r" : "",
              i === 5 ? "lg:border-r-0" : "",
            ].join(" ")}
          >
            <Link
              href={href(locale, `/features#${id}`)}
              className="group flex min-h-[112px] flex-col items-center justify-center gap-3 px-2 py-5 text-center transition-colors hover:bg-cream lg:min-h-[132px]"
            >
              <FeatureIcon id={id} size={30} className="text-brown transition-transform duration-500 group-hover:-translate-y-0.5" />
              <span className="text-[13px] leading-tight font-medium sm:text-[15px]">{dict.features[id].short}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
