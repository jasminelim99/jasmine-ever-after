"use client";

import { useSyncExternalStore } from "react";
import { Check, Gem } from "lucide-react";
import clsx from "clsx";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { images } from "@/lib/images";
import { daysUntil, formatDate, formatMoney, formatShortDate, percent } from "@/lib/format";
import { Photo } from "@/components/ui/photo";

/** Sample figures for the homepage preview only. Real dashboards use each couple's own saved plan. */
const SAMPLE = { weddingDate: new Date(2027, 5, 12), tasksDone: 29, tasksTotal: 42, budget: 80000, spent: 41200, paid: 20700, journey: 40 };

const noSubscribe = () => () => {};
const card = "rounded-[1.5rem] border border-line/70 bg-paper shadow-[0_1px_2px_rgb(81_68_59/0.04),0_30px_60px_-40px_rgb(81_68_59/0.35)]";

/** A miniature of the real dashboard, with a clearly labelled sample wedding. */
export function JournalPage({ locale, labels, dash }: { locale: Locale; labels: Dictionary["glance"]; dash: Dictionary["app"]["dashboard"] }) {
  // Today's date is only known in the browser; the server leaves the number blank.
  const days = useSyncExternalStore(noSubscribe, () => daysUntil(SAMPLE.weddingDate), () => null);
  const progress = percent(SAMPLE.tasksDone, SAMPLE.tasksTotal);
  const money = (n: number) => formatMoney(n, locale);
  const r = 46;
  const circ = 2 * Math.PI * r;

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* Cover */}
      <div className={clsx(card, "grid overflow-hidden lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]")}>
        <div className="relative p-7 sm:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_0%,rgb(233_222_208/0.55),transparent_60%)]" />
          <div className="relative flex items-start justify-between gap-4">
            <p className="text-[12px] tracking-[0.22em] text-muted uppercase">{dash.eyebrow}</p>
            <span className="rounded-full border border-taupe px-3 py-1 text-[12px] text-muted">{labels.sample}</span>
          </div>
          <p className="relative mt-6 font-serif text-[clamp(2.6rem,4.6vw,4.2rem)] leading-none">{labels.couple}</p>
          <p className="relative mt-3 text-[15px] text-muted">{formatDate(SAMPLE.weddingDate, locale)}</p>
          <div className="relative mt-8 flex items-end gap-4 border-t border-line pt-7">
            <p className="font-serif text-[clamp(5rem,9vw,7.5rem)] leading-[0.78] font-light lining-nums tabular-nums">{days ?? " "}</p>
            <p className="pb-1.5 font-serif text-[24px] text-muted italic">{labels.daysToGo}</p>
          </div>
          <div className="relative mt-8">
            <div className="flex justify-between text-[12px] tracking-[0.14em] text-muted uppercase">
              <span>{dash.journeyStart}</span>
              <span>{dash.journeyDay}</span>
            </div>
            <div className="relative mt-3 h-[3px] rounded-full bg-champagne" aria-hidden="true">
              <div className="h-full rounded-full bg-[linear-gradient(90deg,#b49f8b,#51443b)]" style={{ width: `${SAMPLE.journey}%` }} />
              <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-paper bg-brown" style={{ left: `${SAMPLE.journey}%` }} />
            </div>
          </div>
        </div>
        <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-[420px]">
          <Photo image={images.reception} alt={labels.alt} sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>
      </div>

      {/* Three measures */}
      <div className="grid gap-5 md:grid-cols-3 lg:gap-6">
        <div className={clsx(card, "flex items-center gap-6 p-7")}>
          <div className="relative size-[112px] shrink-0">
            <svg viewBox="0 0 112 112" className="size-full -rotate-90" role="img" aria-label={`${labels.progress} ${progress}%`}>
              <circle cx="56" cy="56" r={r} fill="none" stroke="var(--color-champagne)" strokeWidth="6" />
              <circle cx="56" cy="56" r={r} fill="none" stroke="var(--color-brown)" strokeWidth="6" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - progress / 100)} />
            </svg>
            <p className="absolute inset-0 flex items-center justify-center font-serif text-[30px] lining-nums">
              {progress}
              <span className="text-[16px] text-muted">%</span>
            </p>
          </div>
          <div>
            <p className="text-[12px] tracking-[0.18em] text-muted uppercase">{labels.progress}</p>
            <p className="mt-2 text-[15px] lining-nums">{labels.tasksDone.replace("{done}", String(SAMPLE.tasksDone)).replace("{total}", String(SAMPLE.tasksTotal))}</p>
          </div>
        </div>

        <div className={clsx(card, "p-7")}>
          <p className="text-[12px] tracking-[0.18em] text-muted uppercase">{labels.budget}</p>
          <p className="mt-2 font-serif text-[30px] leading-none lining-nums">{money(SAMPLE.spent)}</p>
          <p className="mt-1.5 text-[14px] text-muted lining-nums">
            {labels.spent} / {money(SAMPLE.budget)}
          </p>
          <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-champagne" aria-hidden="true">
            <div className="bg-brown" style={{ width: `${(SAMPLE.paid / SAMPLE.budget) * 100}%` }} />
            <div className="bg-[#b49f8b]" style={{ width: `${((SAMPLE.spent - SAMPLE.paid) / SAMPLE.budget) * 100}%` }} />
          </div>
          <p className="mt-3 text-right text-[14px] text-muted lining-nums">
            {labels.remaining} {money(SAMPLE.budget - SAMPLE.spent)}
          </p>
        </div>

        <div className={clsx(card, "p-7")}>
          <p className="text-[12px] tracking-[0.18em] text-muted uppercase">{labels.upcoming}</p>
          <ul className="mt-3">
            {labels.tasks.map((t) => (
              <li key={t.title} className="flex items-center gap-3 border-b border-line/70 py-2.5 text-[14px] last:border-0">
                <span
                  aria-hidden="true"
                  className={clsx("flex size-[18px] shrink-0 items-center justify-center rounded-full border", t.done ? "border-brown bg-brown text-paper" : "border-taupe")}
                >
                  {t.done && <Check size={11} strokeWidth={2.5} />}
                </span>
                <span className={clsx("flex-1", t.done && "text-muted line-through decoration-taupe")}>{t.title}</span>
                <span className="text-[13px] whitespace-nowrap text-muted">{t.done ? labels.done : t.when}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-[14px]">
            <Gem size={14} strokeWidth={1.5} aria-hidden="true" className="text-muted" />
            {dash.weddingDay}
            <span className="ml-auto font-serif text-[18px]">{formatShortDate(SAMPLE.weddingDate, locale)}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
