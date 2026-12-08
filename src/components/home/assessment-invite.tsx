import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { ButtonLink } from "@/components/ui/button-link";

/** Invitation to the four-step wedding assessment, set like a card on the table. */
export function AssessmentInvite({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const a = dict.assessment.invite;
  return (
    <section id="assessment" className="bg-ivory py-24 lg:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="reveal relative overflow-hidden rounded-card border border-line bg-[radial-gradient(ellipse_at_85%_15%,var(--color-paper)_0%,var(--color-champagne-soft)_55%,var(--color-champagne)_130%)] shadow-paper lg:grid lg:grid-cols-[1.05fr_1fr]">
          <div className="relative px-6 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-24">
            <p className="eyebrow">{dict.eyebrows.assessment}</p>
            <h2 className="mt-5 max-w-xl text-h2">{a.title}</h2>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-muted">{a.line}</p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <ButtonLink href={href(locale, "/assessment")} className="w-full sm:w-auto">
                {a.cta}
                <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
              </ButtonLink>
              <span className="text-center text-[14px] text-muted sm:text-left sm:whitespace-nowrap">{a.time}</span>
            </div>
          </div>

          <div className="relative px-6 pb-14 sm:px-12 lg:flex lg:items-center lg:py-16 lg:pr-16 lg:pl-0">
            {/* A paper card with an arched top, echoing the ceremony arch. */}
            <div className="mx-auto w-full max-w-md rounded-t-[999px] rounded-b-card border border-paper bg-paper/85 px-8 pt-20 pb-10 shadow-float backdrop-blur-sm sm:px-12 sm:pt-24">
              <ol className="space-y-6">
                {a.steps.map((s, i) => (
                  <li key={s} className="flex items-baseline gap-5 border-b border-line pb-5 last:border-b-0 last:pb-0">
                    <span aria-hidden="true" className="w-10 shrink-0 font-serif text-[34px] leading-none font-light text-taupe lining-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-[24px] leading-tight">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
