"use client";

import { useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import clsx from "clsx";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { daysUntil, formatDate, formatMoney, percent } from "@/lib/format";

/** Sample data for the homepage preview only; real dashboards use each couple's saved data. */
const SAMPLE = {
  weddingDate: new Date(2027, 5, 12),
  tasksDone: 29,
  tasksTotal: 42,
  budget: 80000,
  spent: 41200,
};

const noSubscribe = () => () => {};

export function GlancePreview({ locale, labels }: { locale: Locale; labels: Dictionary["glance"] }) {
  // Today's date is only known in the browser; the server renders a blank until then.
  const days = useSyncExternalStore(
    noSubscribe,
    () => daysUntil(SAMPLE.weddingDate),
    () => null,
  );

  const progress = percent(SAMPLE.tasksDone, SAMPLE.tasksTotal);
  const spentPct = percent(SAMPLE.spent, SAMPLE.budget);
  const r = 46;
  const c = 2 * Math.PI * r;

  return (
    <div className="relative rounded-[1.75rem] border border-line bg-ivory p-6 shadow-soft sm:p-9 lg:ml-[-4%]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-serif text-[30px] leading-none">{labels.couple}</p>
          <p className="mt-2 text-[14px] text-brown">{formatDate(SAMPLE.weddingDate, locale)}</p>
        </div>
        <span className="rounded-full bg-cream px-3 py-1 text-[12px] font-medium text-brown">{labels.sample}</span>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="flex items-center gap-5 rounded-2xl bg-cream p-5">
          <div>
            <p className="font-serif text-[64px] leading-[0.9] tabular-nums">{days ?? " "}</p>
            <p className="mt-2 text-[14px] text-brown">{labels.daysToGo}</p>
          </div>
        </div>
        <div className="flex items-center gap-5 rounded-2xl bg-cream p-5">
          <svg viewBox="0 0 110 110" className="size-[92px] shrink-0 -rotate-90" aria-hidden="true">
            <circle cx="55" cy="55" r={r} fill="none" stroke="var(--color-champagne)" strokeWidth="7" />
            <circle
              cx="55" cy="55" r={r} fill="none" stroke="var(--color-taupe)" strokeWidth="7" strokeLinecap="round"
              strokeDasharray={c} strokeDashoffset={c * (1 - progress / 100)}
            />
          </svg>
          <div>
            <p className="font-serif text-[40px] leading-none tabular-nums">{progress}%</p>
            <p className="mt-1 text-[13px] text-brown">{labels.progress}</p>
            <p className="text-[13px] text-brown">
              {labels.tasksDone.replace("{done}", String(SAMPLE.tasksDone)).replace("{total}", String(SAMPLE.tasksTotal))}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <div>
          <h3 className="font-sans text-[13px] font-semibold tracking-normal text-brown">{labels.upcoming}</h3>
          <ul className="mt-3">
            {labels.tasks.map((t) => (
              <li key={t.title} className="flex items-center gap-3 border-b border-line py-3 text-[15px] last:border-0">
                <span
                  className={clsx(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border",
                    t.done ? "border-brown bg-brown text-ivory" : "border-taupe",
                  )}
                >
                  {t.done && <Check size={12} strokeWidth={2.5} aria-hidden="true" />}
                </span>
                <span className={clsx(t.done && "text-brown line-through decoration-taupe")}>{t.title}</span>
                <span className="ml-auto text-[13px] whitespace-nowrap text-brown">{t.done ? labels.done : t.when}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-sans text-[13px] font-semibold tracking-normal text-brown">{labels.dates}</h3>
          <ul className="mt-3">
            {labels.importantDates.map((d) => (
              <li key={d.title} className="flex items-baseline justify-between gap-3 border-b border-line py-3 text-[15px] last:border-0">
                <span>{d.title}</span>
                <span className="font-serif text-[18px] whitespace-nowrap">{d.when}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-sans text-[13px] font-semibold tracking-normal text-brown">{labels.budget}</h3>
          <p className="text-[14px] whitespace-nowrap">
            <span className="text-brown">{labels.spent} </span>
            {formatMoney(SAMPLE.spent, locale)}
            <span className="text-brown"> / {formatMoney(SAMPLE.budget, locale)}</span>
          </p>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-champagne" role="img" aria-label={`${labels.spent} ${spentPct}%`}>
          <div className="h-full rounded-full bg-taupe" style={{ width: `${spentPct}%` }} />
        </div>
        <p className="mt-2 text-right text-[13px] text-brown">
          {labels.remaining} {formatMoney(SAMPLE.budget - SAMPLE.spent, locale)}
        </p>
      </div>
    </div>
  );
}
