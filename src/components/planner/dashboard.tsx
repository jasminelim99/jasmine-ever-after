"use client";

import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import clsx from "clsx";
import { ArrowUpRight, Camera, Check } from "lucide-react";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { formatDate, formatMoney, formatShortDate } from "@/lib/format";
import { parseISODate } from "@/lib/plan/dates";
import { budgetTotals, countdown, guestCounts, seatingCounts, taskProgress, upcomingTasks, vendorTotals } from "@/lib/plan/selectors";
import { updatePlan } from "@/lib/plan/store";
import { Photo } from "@/components/ui/photo";
import { fill, usePlanner } from "./context";
import { useLabels, usePlan, useToday } from "./hooks";
import { Ledger } from "./ui";

/** Reads an image file and shrinks it so it fits comfortably in device storage. */
async function resizePhoto(file: File, max = 1400): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

export function Dashboard() {
  const { locale, t } = usePlanner();
  const d = t.app.dashboard;
  const plan = usePlan();
  const today = useToday();
  const { taskTitle } = useLabels();
  const [photoError, setPhotoError] = useState(false);

  const p = plan.profile;
  const date = parseISODate(p.date);
  const cd = countdown(plan, today);
  const progress = taskProgress(plan);
  const next = upcomingTasks(plan, today, 5);
  const budget = budgetTotals(plan);
  const guests = guestCounts(plan);
  const seating = seatingCounts(plan);
  const vendors = vendorTotals(plan);
  const money = (n: number) => formatMoney(n, locale, p.currency);
  const names = [p.partnerA, p.partnerB].filter(Boolean).join(" & ");

  const onPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = await resizePhoto(file);
      const ok = updatePlan((pl) => ({ ...pl, profile: { ...pl.profile, photo: data } }));
      setPhotoError(!ok);
    } catch {
      setPhotoError(true);
    }
  };

  const r = 64;
  const c = 2 * Math.PI * r;
  const spentPct = budget.total ? Math.min(100, (budget.actual / budget.total) * 100) : 0;

  return (
    <div>
      {/* Opening spread: names and countdown beside the couple's photograph */}
      <section className="grid items-end gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <p className="rise text-[16px] text-muted">{d.welcome}</p>
          <h1 className="rise mt-2 text-[clamp(3rem,6.4vw,5.8rem)] leading-[0.95]">{names}</h1>
          {date && <p className="rise rise-2 mt-5 text-[16px]">{formatDate(date, locale)}</p>}
          {p.venue && <p className="rise rise-2 mt-1 text-[15px] text-muted">{p.venue}</p>}

          <div className="rise rise-3 mt-12 border-t border-line pt-8">
            {cd.kind === "future" && (
              <div className="flex items-end gap-5">
                <p className="font-serif text-[clamp(6rem,14vw,10.5rem)] leading-[0.78] font-light lining-nums tabular-nums">{cd.days}</p>
                <p className="pb-2 font-serif text-[26px] text-muted italic">{cd.days === 1 ? d.dayToGo : d.daysToGo}</p>
              </div>
            )}
            {cd.kind === "today" && <p className="font-serif text-[clamp(2.6rem,5vw,4rem)] leading-tight">{d.today}</p>}
            {cd.kind === "past" && date && (
              <p className="font-serif text-[clamp(2.2rem,4vw,3.2rem)] leading-tight">
                {d.passed} {formatDate(date, locale)}
              </p>
            )}
            {cd.kind === "none" && (
              <div>
                <p className="font-serif text-[clamp(2.2rem,4vw,3.2rem)] leading-tight">{d.noDate}</p>
                <p className="mt-2 text-[15px] text-muted">{d.noDateLine}</p>
                <Link href={href(locale, "/plan/settings")} className="ink-link mt-5 inline-block text-[15px] font-medium">
                  {d.setDate}
                </Link>
              </div>
            )}
          </div>
        </div>

        <figure className="unveil relative aspect-[4/5] overflow-hidden rounded-card bg-beige lg:col-span-5">
          {p.photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo lives in device storage as a data URL
            <img src={p.photo} alt={names} className="absolute inset-0 size-full object-cover" />
          ) : (
            <Photo image={images.reception} alt="" sizes="(min-width: 1024px) 38vw, 100vw" eager />
          )}
          <label className="absolute right-4 bottom-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-paper/90 px-5 text-[14px] font-medium backdrop-blur transition-colors hover:bg-paper focus-within:outline-2 focus-within:outline-brown">
            <Camera size={16} strokeWidth={1.5} aria-hidden="true" />
            {p.photo ? d.photoChange : d.photoAdd}
            <input type="file" accept="image/*" className="sr-only" onChange={onPhoto} />
          </label>
        </figure>
      </section>
      {photoError && (
        <p role="alert" className="mt-4 text-[14px] text-[#9a4b41]">
          {d.photoError}
        </p>
      )}

      <Ledger
        items={[
          {
            label: d.remaining,
            value: budget.total ? money(budget.remaining ?? 0) : "—",
            hint: budget.total ? `${d.of} ${money(budget.total)}` : d.noBudget,
            tone: (budget.remaining ?? 0) < 0 ? "warn" : undefined,
          },
          {
            label: d.guests,
            value: (
              <>
                {guests.confirmed} <span className="font-sans text-[14px] text-muted">{d.attending}</span>
              </>
            ),
            hint: fill(d.invitedOf, { n: guests.total }),
          },
          { label: d.vendors, value: vendors.count, hint: fill(d.booked, { n: vendors.booked }) },
          { label: d.seating, value: `${seating.seated}/${seating.attending}`, hint: fill(d.seated, { n: seating.seated, total: seating.attending }) },
        ]}
      />

      <section className="mt-14 grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-[34px] leading-tight">{d.upcoming}</h2>
            <Link href={href(locale, "/plan/checklist")} className="ink-link inline-flex items-center gap-1 text-[14px] text-muted">
              {t.app.common.viewAll}
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
          {next.length === 0 ? (
            <p className="mt-6 font-serif text-[22px] text-muted">{progress.total ? d.noUpcoming : d.noTasks}</p>
          ) : (
            <ul className="mt-5 border-t border-line">
              {next.map((task) => {
                const due = parseISODate(task.due);
                const title = taskTitle(task);
                return (
                  <li key={task.id} className="flex items-center gap-4 border-b border-line py-4">
                    <button
                      type="button"
                      aria-label={fill(t.app.checklist.markDone, { name: title })}
                      onClick={() => updatePlan((pl) => ({ ...pl, tasks: pl.tasks.map((x) => (x.id === task.id ? { ...x, done: true } : x)) }))}
                      className="group flex size-11 shrink-0 items-center justify-center rounded-full"
                    >
                      <span className="flex size-[22px] items-center justify-center rounded-full border border-taupe transition-colors group-hover:border-brown group-hover:bg-brown/5">
                        <Check size={13} strokeWidth={2} className="opacity-0 transition-opacity group-hover:opacity-60" aria-hidden="true" />
                      </span>
                    </button>
                    <span className="min-w-0 flex-1 text-[16px]">{title}</span>
                    {due && (
                      <span className={clsx("text-[14px] whitespace-nowrap", task.overdue ? "text-[#9a4b41]" : "text-muted")}>
                        {task.overdue && <span className="mr-2">{d.overdue}</span>}
                        {formatShortDate(due, locale)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="space-y-12 lg:col-span-5 lg:border-l lg:border-line lg:pl-14">
          <div>
            <h2 className="text-[34px] leading-tight">{d.progress}</h2>
            <div className="mt-6 flex items-center gap-7">
              <svg viewBox="0 0 160 160" className="size-[150px] shrink-0 -rotate-90" role="img" aria-label={`${d.progress} ${progress.percent}%`}>
                <circle cx="80" cy="80" r={r} fill="none" stroke="var(--color-champagne)" strokeWidth="5" />
                <circle
                  cx="80" cy="80" r={r} fill="none" stroke="var(--color-brown)" strokeOpacity="0.75" strokeWidth="5" strokeLinecap="round"
                  strokeDasharray={c} strokeDashoffset={c * (1 - progress.percent / 100)}
                  className="transition-[stroke-dashoffset] duration-1000 ease-[var(--ease-lux)]"
                />
              </svg>
              <div>
                <p className="font-serif text-[56px] leading-none lining-nums tabular-nums">{progress.percent}%</p>
                <p className="mt-2 text-[14px] text-muted">
                  {progress.total ? fill(d.tasksDone, { done: progress.done, total: progress.total }) : d.noTasks}
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-[34px] leading-tight">{d.budget}</h2>
              <Link href={href(locale, "/plan/budget")} className="ink-link inline-flex items-center gap-1 text-[14px] text-muted">
                {t.app.common.viewAll}
                <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
            {budget.total ? (
              <>
                <p className="mt-5 text-[15px] text-muted lining-nums tabular-nums">
                  {d.spent} <span className="font-serif text-[30px] text-brown">{money(budget.actual)}</span> {d.of} {money(budget.total)}
                </p>
                <div className="mt-4 h-1 rounded-full bg-champagne" role="img" aria-label={`${d.spent} ${Math.round(spentPct)}%`}>
                  <div className={clsx("h-full rounded-full", (budget.remaining ?? 0) < 0 ? "bg-[#b4645a]" : "bg-brown/70")} style={{ width: `${spentPct}%` }} />
                </div>
                <p className={clsx("mt-3 text-right text-[14px] lining-nums tabular-nums", (budget.remaining ?? 0) < 0 ? "text-[#9a4b41]" : "text-muted")}>
                  {(budget.remaining ?? 0) < 0 ? fill(d.over, { amount: money(-(budget.remaining ?? 0)) }) : `${d.remaining} ${money(budget.remaining ?? 0)}`}
                </p>
              </>
            ) : (
              <p className="mt-5 text-[15px] text-muted">{d.noBudget}</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
