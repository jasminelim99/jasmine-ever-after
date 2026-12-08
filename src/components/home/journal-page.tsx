"use client";

import { useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import clsx from "clsx";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { daysUntil, formatDate, formatMoney, percent } from "@/lib/format";

/** Sample figures for the homepage preview only. Real dashboards use each couple's own saved plan. */
const SAMPLE = { weddingDate: new Date(2027, 5, 12), tasksDone: 29, tasksTotal: 42, budget: 80000, spent: 41200 };

const noSubscribe = () => () => {};

export function JournalPage({ locale, labels }: { locale: Locale; labels: Dictionary["glance"] }) {
  // Today's date is only known in the browser; the server leaves the number blank.
  const days = useSyncExternalStore(noSubscribe, () => daysUntil(SAMPLE.weddingDate), () => null);
  const progress = percent(SAMPLE.tasksDone, SAMPLE.tasksTotal);
  const spentPct = percent(SAMPLE.spent, SAMPLE.budget);

  return (
    <div className="relative p-7 sm:p-10 lg:p-14">
      <div className="flex items-start justify-between gap-4">
        <p className="text-[14px] text-muted">{formatDate(SAMPLE.weddingDate, locale)}</p>
        <span className="rounded-full border border-line px-3 py-1 text-[12px] text-muted">{labels.sample}</span>
      </div>

      <div className="mt-6 flex items-end gap-4">
        <p className="font-serif text-[96px] leading-[0.8] font-light lining-nums tabular-nums sm:text-[128px]">{days ?? " "}</p>
        <p className="pb-2 font-serif text-[24px] text-muted italic">{labels.daysToGo}</p>
      </div>

      <div className="mt-10">
        <div className="flex items-baseline justify-between gap-4 text-[14px]">
          <span>{labels.progress}</span>
          <span className="text-muted lining-nums tabular-nums">
            {labels.tasksDone.replace("{done}", String(SAMPLE.tasksDone)).replace("{total}", String(SAMPLE.tasksTotal))}
          </span>
        </div>
        <div className="mt-3 h-[3px] rounded-full bg-champagne" role="img" aria-label={`${labels.progress} ${progress}%`}>
          <div className="h-full rounded-full bg-brown/70" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="mt-10 grid gap-10 border-t border-line pt-8 sm:grid-cols-2">
        <div>
          <h3 className="font-serif text-[22px]">{labels.upcoming}</h3>
          <ul className="mt-4">
            {labels.tasks.map((t) => (
              <li key={t.title} className="flex items-center gap-3 border-b border-line/70 py-3 text-[14px] last:border-0">
                <span
                  aria-hidden="true"
                  className={clsx(
                    "flex size-[18px] shrink-0 items-center justify-center rounded-full border",
                    t.done ? "border-brown/60 bg-brown/60 text-paper" : "border-taupe",
                  )}
                >
                  {t.done && <Check size={11} strokeWidth={2.5} />}
                </span>
                <span className={clsx("flex-1", t.done && "text-muted line-through decoration-taupe")}>{t.title}</span>
                <span className="text-[13px] whitespace-nowrap text-muted">{t.done ? labels.done : t.when}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-serif text-[22px]">{labels.dates}</h3>
          <ul className="mt-4">
            {labels.importantDates.map((d) => (
              <li key={d.title} className="flex items-baseline justify-between gap-3 border-b border-line/70 py-3 text-[14px] last:border-0">
                <span>{d.title}</span>
                <span className="font-serif text-[18px] whitespace-nowrap">{d.when}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-8 border-t border-line pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-serif text-[22px]">{labels.budget}</h3>
          <p className="text-[14px] text-muted lining-nums tabular-nums">
            {labels.spent} <span className="text-brown">{formatMoney(SAMPLE.spent, locale)}</span> / {formatMoney(SAMPLE.budget, locale)}
          </p>
        </div>
        <div className="mt-3 h-[3px] rounded-full bg-champagne">
          <div className="h-full rounded-full bg-taupe" style={{ width: `${spentPct}%` }} />
        </div>
        <p className="mt-2 text-right text-[13px] text-muted lining-nums tabular-nums">
          {labels.remaining} {formatMoney(SAMPLE.budget - SAMPLE.spent, locale)}
        </p>
      </div>
    </div>
  );
}
