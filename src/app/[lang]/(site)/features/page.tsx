import type { Metadata } from "next";
import { Check } from "lucide-react";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { featureIds, href } from "@/i18n/paths";
import { FeatureIcon } from "@/components/feature-icon";
import { ButtonLink } from "@/components/ui/button-link";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.pages.features.title} · ${dict.brand}` };
}

export default async function FeaturesPage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-28 sm:px-8 lg:pt-28">
      <h1 className="rise text-display">{dict.pages.features.title}</h1>
      <p className="rise rise-2 mt-5 text-[18px] text-brown">{dict.pages.features.line}</p>
      <div className="mt-16 grid gap-x-12 md:grid-cols-2">
        {featureIds.map((id) => {
          const f = dict.features[id];
          return (
            <article key={id} id={id} className="reveal scroll-mt-28 border-t border-line py-10">
              <FeatureIcon id={id} size={34} className="text-brown" />
              <h2 className="mt-5 text-[34px] leading-tight">{f.title}</h2>
              <p className="mt-2 text-[17px] text-brown">{f.line}</p>
              <ul className="mt-5 space-y-2">
                {f.points.map((p) => (
                  <li key={p} className="flex gap-3 text-[16px]">
                    <Check size={18} strokeWidth={1.5} className="mt-1 shrink-0 text-taupe" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
      <div className="mt-10 text-center">
        <ButtonLink href={href(locale, "/signup")}>{dict.hero.primary}</ButtonLink>
      </div>
    </section>
  );
}
