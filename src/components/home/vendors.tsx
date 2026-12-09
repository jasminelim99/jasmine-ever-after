import Link from "next/link";
import { ArrowUpRight, Brush, Camera, ClipboardList, Flower2, Landmark, Ribbon, Video, type LucideIcon } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";

const keys = ["venues", "photographers", "videographers", "makeup", "florists", "planners", "boutiques"] as const;
const icons: Record<(typeof keys)[number], LucideIcon> = {
  venues: Landmark,
  photographers: Camera,
  videographers: Video,
  makeup: Brush,
  florists: Flower2,
  planners: ClipboardList,
  boutiques: Ribbon,
};

/** Vendor categories as a typographic register on soft beige. */
export function Vendors({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const v = dict.vendors;
  const to = href(locale, "/features#vendors");
  return (
    <section id="vendor-directory" className="scroll-mt-20 bg-beige py-24 lg:py-36">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="reveal">
          <p className="eyebrow">{dict.eyebrows.vendors}</p>
          <h2 className="mt-5 text-h2">{v.title}</h2>
        </div>
          <p className="reveal mt-5 max-w-sm text-[17px] text-muted">{v.line}</p>
          <Link href={href(locale, "/plan/vendors")} className="reveal ink-link mt-10 inline-flex items-center gap-2 text-[15px]">
            {v.cta}
            <ArrowUpRight size={17} strokeWidth={1.25} aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid border-t border-brown/15 sm:grid-cols-2 lg:col-span-8">
          {keys.map((k, i) => (
            <li key={k} className="border-b border-brown/15 sm:odd:border-r sm:odd:pr-8 sm:even:pl-8 sm:[&:last-child:nth-child(odd)]:border-r-0">
              <Link href={to} className="group flex items-center gap-5 py-6">
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-full border border-paper bg-[radial-gradient(circle_at_30%_25%,var(--color-paper),var(--color-champagne-soft))] text-brown/75 shadow-[0_10px_24px_-16px_rgb(81_68_59/0.45)] transition-colors duration-500 group-hover:bg-brown group-hover:text-ivory"
                >
                  {(() => {
                    const Icon = icons[k];
                    return <Icon size={19} strokeWidth={1.4} />;
                  })()}
                </span>
                <span className="flex-1 font-serif text-[26px] leading-tight transition-transform duration-500 group-hover:translate-x-1 sm:text-[30px]">
                  {v.categories[k]}
                </span>
                <span className="text-[12px] tracking-[0.2em] text-muted lining-nums">{String(i + 1).padStart(2, "0")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
