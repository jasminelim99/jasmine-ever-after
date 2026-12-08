import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { ButtonLink } from "@/components/ui/button-link";
import { AssistantDemo } from "./assistant-demo";

/** The assistant introduced on soft champagne light, with a short, clearly labelled demo. */
export function Assistant({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const a = dict.assistant;
  return (
    <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_78%_50%,var(--color-champagne)_0%,var(--color-champagne-soft)_45%,var(--color-ivory)_85%)]">
      <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-24 sm:px-8 lg:min-h-[760px] lg:grid-cols-2 lg:gap-20 lg:py-32">
        <div>
          <div className="reveal">
          <p className="eyebrow">{dict.eyebrows.assistant}</p>
          <h2 className="mt-5 text-h2">{a.title}</h2>
        </div>
          <p className="reveal mt-5 max-w-md text-[17px] text-muted">{a.line}</p>
          <div className="reveal mt-10">
            <ButtonLink href={href(locale, "/plan/assistant")} className="group">
              {a.cta}
              <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1" />
            </ButtonLink>
          </div>
        </div>
        <div className="reveal lg:justify-self-end">
          <AssistantDemo labels={a} locale={locale} />
        </div>
      </div>
    </section>
  );
}
