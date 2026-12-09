"use client";

import { SwanMark } from "@/components/swan";
import Link from "next/link";
import { useState, type ChangeEvent, type ReactNode } from "react";
import clsx from "clsx";
import { ArrowUpRight, Camera, Check, Gem } from "lucide-react";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { formatDate, formatMoney, formatMonthShort, formatShortDate } from "@/lib/format";
import { parseISODate } from "@/lib/plan/dates";
import {
  budgetByCategory,
  budgetTotals,
  countdown,
  guestCounts,
  journey,
  milestones,
  monthlyTimeline,
  seatingCounts,
  taskProgress,
  upcomingTasks,
  vendorTotals,
} from "@/lib/plan/selectors";
import { updatePlan } from "@/lib/plan/store";
import { Photo } from "@/components/ui/photo";
import { fill, usePlanner } from "./context";
import { useLabels, usePlan, useToday } from "./hooks";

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

const warn = "text-[#9a4b41]";
/** Category tones for the budget: coffee to champagne, never saturated. */
const tones = ["#51443b", "#8a7465", "#b49f8b", "#d8c9b8"];

/** A dashboard card: paper surface, hairline border, soft shadow, generous padding. */
function Panel({ eyebrow, title, action, children, className }: { eyebrow?: string; title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={clsx("rounded-[1.5rem] border border-line/70 bg-paper p-6 shadow-[0_1px_2px_rgb(81_68_59/0.04),0_24px_48px_-36px_rgb(81_68_59/0.32)] sm:p-8", className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          {eyebrow && <p className="text-[12px] tracking-[0.22em] text-muted uppercase">{eyebrow}</p>}
          <h2 className={clsx("text-[28px] leading-tight sm:text-[32px]", eyebrow && "mt-2")}>{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function More({ to, label }: { to: string; label: string }) {
  return (
    <Link
      href={to}
      aria-label={label}
      title={label}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-brown hover:bg-brown hover:text-ivory"
    >
      <ArrowUpRight size={17} strokeWidth={1.5} aria-hidden="true" />
    </Link>
  );
}

function Legend({ items }: { items: { color: string; label: string; value: ReactNode; ring?: boolean }[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-3 text-[15px]">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-full"
            style={it.ring ? { boxShadow: `inset 0 0 0 1.5px ${it.color}` } : { background: it.color }}
          />
          <span className="flex-1 text-muted">{it.label}</span>
          <span className="lining-nums tabular-nums">{it.value}</span>
        </li>
      ))}
    </ul>
  );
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
  const trip = journey(plan, today);
  const months = monthlyTimeline(plan, today);
  const marks = milestones(plan);
  const cats = budgetByCategory(plan);
  const money = (n: number) => formatMoney(n, locale, p.currency);
  const names = [p.partnerA, p.partnerB].filter(Boolean).join(" & ");
  const link = (path: string) => href(locale, path);
  const overdue = plan.tasks.filter((x) => {
    const due = parseISODate(x.due);
    return !x.done && due && due < today;
  }).length;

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
  const markDone = (id: string) => updatePlan((pl) => ({ ...pl, tasks: pl.tasks.map((x) => (x.id === id ? { ...x, done: true } : x)) }));

  // Countdown in friendlier units beneath the big number.
  let span = "";
  if (cd.kind === "future") {
    if (cd.days >= 60) {
      const m = Math.floor(cd.days / 30.44);
      const w = Math.floor((cd.days - m * 30.44) / 7);
      span = w > 0 ? fill(d.monthsWeeks, { m, w }) : fill(d.monthsOnly, { m });
    } else if (cd.days >= 7) span = fill(d.weeksDays, { w: Math.floor(cd.days / 7), d: cd.days % 7 });
  }

  // Progress ring
  const r = 58;
  const circ = 2 * Math.PI * r;

  // Budget bar: paid, spent but unpaid, still available (relative to the larger of total and spending).
  const base = Math.max(budget.total ?? 0, budget.actual, 1);
  const paidW = (Math.min(budget.paid, budget.actual) / base) * 100;
  const spentW = (Math.max(0, budget.actual - budget.paid) / base) * 100;
  const over = (budget.remaining ?? 0) < 0;
  const topCats = cats.slice(0, 3);
  const restCats = cats.slice(3).reduce((s, x) => s + x.amount, 0);
  const catLabels = t.app.budget.categories as Record<string, string>;

  // RSVP bar
  const rsvp = [
    { key: "confirmed", n: guests.confirmed, color: "#51443b", label: t.app.guests.statuses.confirmed },
    { key: "invited", n: guests.invited, color: "#b49f8b", label: t.app.guests.statuses.invited },
    { key: "notInvited", n: guests.notInvited, color: "#e9ded0", label: t.app.guests.statuses.notInvited },
    { key: "declined", n: guests.declined, color: "#d8c9b8", label: t.app.guests.statuses.declined, ring: true },
  ];
  const maxMonth = Math.max(1, ...months.map((m) => m.total + (m === months[0] ? m.overdue : 0)));

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* 1 · The cover: names, countdown and the planning journey beside the couple's photograph */}
      <section className="rise grid overflow-hidden rounded-[1.75rem] border border-line/70 bg-paper shadow-[0_1px_2px_rgb(81_68_59/0.04),0_40px_80px_-50px_rgb(81_68_59/0.4)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="relative flex flex-col p-6 sm:p-10 lg:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_0%,rgb(233_222_208/0.55),transparent_60%)]" />
          <div className="relative">
            <p className="text-[12px] tracking-[0.24em] text-muted uppercase">{d.eyebrow}</p>
            <p className="mt-6 flex items-center gap-3 text-[15px] text-muted">
              <SwanMark size={44} className="swan-in" />
              {d.welcome}
            </p>
            <h1 className="mt-1 text-[clamp(2.8rem,5.6vw,5.2rem)] leading-[0.98]">{names}</h1>
            <p className="mt-4 text-[15px]">
              {date && formatDate(date, locale)}
              {date && p.venue && <span className="mx-2 text-taupe">·</span>}
              {p.venue && <span className="text-muted">{p.venue}</span>}
            </p>
          </div>

          <div className="relative mt-10 border-t border-line pt-8 lg:mt-auto">
            {cd.kind === "future" && (
              <>
                <div className="flex flex-wrap items-end gap-x-5 gap-y-1">
                  <p className="font-serif text-[clamp(5.5rem,11vw,9rem)] leading-[0.78] font-light lining-nums tabular-nums">{cd.days}</p>
                  <div className="pb-1.5">
                    <p className="font-serif text-[24px] text-muted italic">{cd.days === 1 ? d.dayToGo : d.daysToGo}</p>
                    {span && <p className="text-[13px] text-muted">{span}</p>}
                  </div>
                </div>
                {trip && (
                  <div className="mt-9">
                    <div className="flex justify-between text-[12px] tracking-[0.16em] text-muted uppercase">
                      <span>{d.journeyStart}</span>
                      <span>{fill(d.journeyPct, { n: trip.percent })}</span>
                      <span>{d.journeyDay}</span>
                    </div>
                    <div className="relative mt-3 h-[3px] rounded-full bg-champagne" role="img" aria-label={`${d.journey}: ${fill(d.journeyPct, { n: trip.percent })}`}>
                      <div className="h-full rounded-full bg-[linear-gradient(90deg,#b49f8b,#51443b)] transition-[width] duration-1000" style={{ width: `${trip.percent}%` }} />
                      <span
                        aria-hidden="true"
                        className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-paper bg-brown shadow-[0_0_0_4px_rgb(81_68_59/0.10)]"
                        style={{ left: `${trip.percent}%` }}
                      />
                      <Gem aria-hidden="true" size={15} strokeWidth={1.5} className="absolute top-1/2 -right-1 -translate-y-1/2 translate-x-full text-muted" />
                    </div>
                    <div className="mt-2.5 flex justify-between text-[12px] text-muted lining-nums">
                      <span>{formatShortDate(trip.start, locale)}</span>
                      <span>{formatShortDate(trip.end, locale)}</span>
                    </div>
                  </div>
                )}
              </>
            )}
            {cd.kind === "today" && <p className="font-serif text-[clamp(2.4rem,4.4vw,3.6rem)] leading-tight">{d.today}</p>}
            {cd.kind === "past" && date && (
              <p className="font-serif text-[clamp(2rem,3.6vw,3rem)] leading-tight">
                {d.passed} {formatDate(date, locale)}
              </p>
            )}
            {cd.kind === "none" && (
              <div>
                <p className="font-serif text-[clamp(2rem,3.6vw,3rem)] leading-tight">{d.noDate}</p>
                <p className="mt-2 text-[15px] text-muted">{d.noDateLine}</p>
                <Link href={link("/plan/settings")} className="ink-link mt-5 inline-block text-[15px] font-medium">
                  {d.setDate}
                </Link>
              </div>
            )}
          </div>
        </div>

        <figure className="relative aspect-[4/3] overflow-hidden bg-beige sm:aspect-[16/10] lg:aspect-auto lg:min-h-[560px]">
          <div className="unveil absolute inset-0">
            {p.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo lives in device storage as a data URL
              <img src={p.photo} alt={names} className="absolute inset-0 size-full object-cover" />
            ) : (
              <Photo image={images.reception} alt="" sizes="(min-width: 1024px) 40vw, 100vw" eager />
            )}
          </div>
          <label className="absolute right-4 bottom-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-paper/90 px-5 text-[14px] font-medium shadow-paper backdrop-blur transition-colors hover:bg-paper focus-within:outline-2 focus-within:outline-brown sm:right-6 sm:bottom-6">
            <Camera size={16} strokeWidth={1.5} aria-hidden="true" />
            {p.photo ? d.photoChange : d.photoAdd}
            <input type="file" accept="image/*" className="sr-only" onChange={onPhoto} />
          </label>
        </figure>
      </section>
      {photoError && (
        <p role="alert" className={clsx("text-[14px]", warn)}>
          {d.photoError}
        </p>
      )}

      {/* 2 · Three measures: progress, budget, guests */}
      <div className="grid gap-6 md:grid-cols-2 lg:gap-8 xl:grid-cols-3">
        <Panel eyebrow={d.progress} title={progress.total ? `${progress.done} / ${progress.total}` : d.progress} action={<More to={link("/plan/checklist")} label={d.openChecklist} />}>
          <div className="mt-7 flex items-center gap-7">
            <div className="relative size-[140px] shrink-0">
              <svg viewBox="0 0 140 140" className="size-full -rotate-90" role="img" aria-label={`${d.progress} ${progress.percent}%`}>
                <circle cx="70" cy="70" r={r} fill="none" stroke="var(--color-champagne)" strokeWidth="7" />
                <circle cx="70" cy="70" r={r - 11} fill="none" stroke="var(--color-line)" strokeWidth="1" strokeDasharray="1 5" />
                <circle
                  cx="70"
                  cy="70"
                  r={r}
                  fill="none"
                  stroke="var(--color-brown)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - progress.percent / 100)}
                  className="transition-[stroke-dashoffset] duration-1000 ease-[var(--ease-lux)]"
                />
              </svg>
              <p className="absolute inset-0 flex items-center justify-center font-serif text-[38px] lining-nums tabular-nums">
                {progress.percent}
                <span className="text-[20px] text-muted">%</span>
              </p>
            </div>
            <div className="min-w-0 flex-1">
              {progress.total ? (
                <Legend
                  items={[
                    { color: "#51443b", label: d.done, value: progress.done },
                    { color: "#d8c9b8", label: d.open, value: progress.total - progress.done - overdue },
                    { color: "#b4645a", label: d.overdueLabel, value: overdue, ring: true },
                  ]}
                />
              ) : (
                <p className="text-[14px] text-muted">{d.noTasks}</p>
              )}
            </div>
          </div>
          {next[0] && (
            <div className="mt-7 rounded-[1rem] bg-beige/70 px-5 py-4">
              <p className="text-[12px] tracking-[0.2em] text-muted uppercase">{d.upNext}</p>
              <p className="mt-1.5 font-serif text-[20px] leading-snug">{taskTitle(next[0])}</p>
              {parseISODate(next[0].due) && (
                <p className={clsx("mt-1 text-[13px] lining-nums", next[0].overdue ? warn : "text-muted")}>
                  {formatShortDate(parseISODate(next[0].due)!, locale)}
                </p>
              )}
            </div>
          )}
        </Panel>

        <Panel eyebrow={d.budget} title={budget.total ? money(budget.actual) : d.budget} action={<More to={link("/plan/budget")} label={t.features.budget.title} />}>
          {budget.total ? (
            <>
              <p className="mt-1 text-[15px] text-muted lining-nums">
                {d.spent} {d.of} {money(budget.total)}
              </p>
              <div className="mt-6 flex h-2.5 overflow-hidden rounded-full bg-champagne" role="img" aria-label={`${d.spent} ${money(budget.actual)} ${d.of} ${money(budget.total)}`}>
                <div className="h-full bg-brown" style={{ width: `${paidW}%` }} />
                <div className={clsx("h-full", over ? "bg-[#b4645a]" : "bg-[#b49f8b]")} style={{ width: `${spentW}%` }} />
              </div>
              <div className="mt-5">
                <Legend
                  items={[
                    { color: "#51443b", label: d.paid, value: money(budget.paid) },
                    { color: "#b49f8b", label: d.spentNotPaid, value: money(Math.max(0, budget.actual - budget.paid)) },
                    {
                      color: over ? "#b4645a" : "#e9ded0",
                      label: over ? fill(d.over, { amount: "" }).trim() : d.unspent,
                      value: <span className={clsx(over && warn)}>{money(Math.abs(budget.remaining ?? 0))}</span>,
                    },
                  ]}
                />
              </div>
              {topCats.length > 0 && (
                <div className="mt-6 border-t border-line pt-5">
                  <p className="text-[12px] tracking-[0.2em] text-muted uppercase">{d.topCategories}</p>
                  <div className="mt-3 flex h-1.5 overflow-hidden rounded-full" aria-hidden="true">
                    {[...topCats, ...(restCats ? [{ category: "other", amount: restCats }] : [])].map((x, i) => (
                      <div key={x.category + i} style={{ flexGrow: x.amount, background: tones[i] ?? tones[3] }} />
                    ))}
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-muted">
                    {topCats.map((x, i) => (
                      <li key={x.category} className="flex items-center gap-1.5">
                        <span aria-hidden="true" className="size-2 rounded-full" style={{ background: tones[i] }} />
                        {catLabels[x.category] ?? x.category}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="mt-6">
              <p className="text-[15px] text-muted">{d.noBudget}</p>
              <Link href={link("/plan/budget")} className="ink-link mt-4 inline-block text-[15px] font-medium">
                {d.setBudget}
              </Link>
            </div>
          )}
        </Panel>

        <Panel
          eyebrow={d.guestsTitle}
          title={`${guests.confirmed} ${d.attending}`}
          action={<More to={link("/plan/guests")} label={t.features.guests.title} />}
          className="md:col-span-2 xl:col-span-1"
        >
          {guests.total ? (
            <>
              <p className="mt-1 text-[14px] text-muted">{fill(d.invitedOf, { n: guests.total })}</p>
              <div className="mt-6 flex h-2.5 gap-[3px] overflow-hidden rounded-full" role="img" aria-label={rsvp.map((x) => `${x.label} ${x.n}`).join(", ")}>
                {rsvp
                  .filter((x) => x.n > 0)
                  .map((x) => (
                    <div key={x.key} className="h-full first:rounded-l-full last:rounded-r-full" style={{ flexGrow: x.n, background: x.color }} />
                  ))}
              </div>
              <div className="mt-5 grid gap-6 md:grid-cols-2 xl:grid-cols-1">
                <Legend items={rsvp.map((x) => ({ color: x.color, label: x.label, value: x.n }))} />
                <div className="border-t border-line pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-6 xl:border-t xl:border-l-0 xl:pt-5 xl:pl-0">
                  <div className="flex items-baseline justify-between text-[14px]">
                    <span className="text-muted">{d.seatingLine}</span>
                    <span className="lining-nums tabular-nums">
                      {seating.seated} / {seating.attending}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1" aria-hidden="true">
                    {Array.from({ length: Math.min(seating.attending, 60) }, (_, i) => (
                      <span key={i} className={clsx("size-2 rounded-full", i < seating.seated ? "bg-brown/80" : "border border-taupe")} />
                    ))}
                  </div>
                  <Link href={link("/plan/vendors")} className="mt-5 flex items-baseline justify-between border-t border-line pt-4 text-[14px] transition-colors hover:text-brown">
                    <span className="text-muted">{t.features.vendors.title}</span>
                    <span className="lining-nums">
                      {vendors.count} · {fill(d.booked, { n: vendors.booked })}
                    </span>
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="mt-6">
              <p className="text-[15px] text-muted">{d.noGuests}</p>
              <Link href={link("/plan/guests")} className="ink-link mt-4 inline-block text-[15px] font-medium">
                {d.addGuests}
              </Link>
            </div>
          )}
        </Panel>
      </div>

      {/* 3 · What comes next, and the landmarks along the way */}
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <Panel eyebrow={d.upcoming} title={t.features.checklist.title} action={<More to={link("/plan/checklist")} label={d.openChecklist} />} className="lg:col-span-7">
          {next.length === 0 ? (
            <p className="mt-6 font-serif text-[22px] text-muted">{progress.total ? d.noUpcoming : d.noTasks}</p>
          ) : (
            <ul className="mt-5">
              {next.map((task) => {
                const due = parseISODate(task.due);
                const title = taskTitle(task);
                return (
                  <li key={task.id} className="flex items-center gap-3 border-b border-line py-2 last:border-b-0 sm:gap-4">
                    <button
                      type="button"
                      aria-label={fill(t.app.checklist.markDone, { name: title })}
                      onClick={() => markDone(task.id)}
                      className="group flex size-11 shrink-0 items-center justify-center rounded-full"
                    >
                      <span className="flex size-6 items-center justify-center rounded-full border border-taupe bg-paper transition-colors group-hover:border-brown group-hover:bg-brown group-hover:text-ivory">
                        <Check size={13} strokeWidth={2} className="opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                      </span>
                    </button>
                    <span className="min-w-0 flex-1 text-[16px]">{title}</span>
                    {due && (
                      <span
                        className={clsx(
                          "shrink-0 rounded-full px-3 py-1 text-[12px] whitespace-nowrap lining-nums",
                          task.overdue ? "bg-[#f6e6e1] text-[#9a4b41]" : "bg-beige text-muted",
                        )}
                      >
                        {task.overdue ? `${d.overdue} · ` : ""}
                        {formatShortDate(due, locale)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel eyebrow={d.journey} title={d.milestones} className="bg-[linear-gradient(180deg,var(--color-paper),rgb(239_232_223/0.55))] lg:col-span-5">
          <ol className="relative mt-7 space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-taupe">
            {marks.map((m) => {
              const due = parseISODate(m.due);
              return (
                <li key={m.id} className="relative flex items-baseline gap-4 pl-8">
                  <span
                    aria-hidden="true"
                    className={clsx(
                      "absolute top-1.5 left-0 flex size-[15px] items-center justify-center rounded-full border",
                      m.done ? "border-brown bg-brown text-ivory" : "border-taupe bg-paper",
                    )}
                  >
                    {m.done && <Check size={9} strokeWidth={3} />}
                  </span>
                  <span className={clsx("flex-1 text-[15px]", m.done && "text-muted line-through decoration-taupe")}>{taskTitle(m)}</span>
                  <span className="shrink-0 text-[13px] text-muted lining-nums">{due ? formatShortDate(due, locale) : "—"}</span>
                </li>
              );
            })}
            {marks.length === 0 && <li className="pl-8 text-[14px] text-muted">{d.noMilestones}</li>}
            <li className="relative flex items-baseline gap-4 pl-8">
              <span aria-hidden="true" className="absolute top-0.5 -left-[3px] flex size-[22px] items-center justify-center rounded-full bg-brown text-ivory">
                <Gem size={11} strokeWidth={1.75} />
              </span>
              <span className="flex-1 font-serif text-[20px] leading-tight">{d.weddingDay}</span>
              <span className="shrink-0 text-[13px] lining-nums">{date ? formatShortDate(date, locale) : "—"}</span>
            </li>
          </ol>
        </Panel>
      </div>

      {/* 4 · The timeline: every month until the wedding, sized by its tasks */}
      <Panel eyebrow={t.features.checklist.title} title={d.timeline} action={<More to={link("/plan/checklist")} label={d.openChecklist} />}>
        <p className="mt-1 text-[14px] text-muted">{d.timelineLine}</p>
        {months.length === 0 ? (
          <p className="mt-6 text-[15px] text-muted">{date ? d.noUpcoming : d.timelineEmpty}</p>
        ) : (
          <div className="no-scrollbar -mx-6 mt-8 overflow-x-auto px-6 sm:-mx-8 sm:px-8">
            <ol className="flex min-w-max items-end gap-2 sm:min-w-full sm:gap-3">
              {months.map((m, i) => {
                const total = m.total + (i === 0 ? m.overdue : 0);
                const h = 18 + (total / maxMonth) * 92;
                const showYear = i === 0 || m.date.getMonth() === 0;
                return (
                  <li key={m.key} className="flex w-[58px] flex-col items-center sm:w-auto sm:min-w-[56px] sm:max-w-[120px] sm:flex-1" title={total ? fill(d.tasksCount, { n: total }) : d.noTasksMonth}>
                    <span className="mb-2 text-[12px] text-muted lining-nums tabular-nums">{total || ""}</span>
                    <div
                      className={clsx(
                        "relative flex w-full flex-col-reverse overflow-hidden rounded-[10px]",
                        m.wedding ? "bg-brown" : total ? "bg-champagne" : "border border-dashed border-line",
                      )}
                      style={{ height: m.wedding ? 110 : h }}
                    >
                      {!m.wedding && total > 0 && <div className="w-full bg-brown/75" style={{ height: `${(m.done / total) * 100}%` }} />}
                      {!m.wedding && m.overdue > 0 && <div className="w-full bg-[#b4645a]/70" style={{ height: `${(m.overdue / total) * 100}%` }} />}
                      {m.wedding && <Gem size={18} strokeWidth={1.5} className="m-auto text-ivory" aria-hidden="true" />}
                    </div>
                    <span className={clsx("mt-3 text-[13px]", m.wedding ? "font-medium" : "text-muted", i === 0 && "text-brown")}>{formatMonthShort(m.date, locale)}</span>
                    <span className="h-4 text-[12px] text-muted lining-nums">{showYear ? m.date.getFullYear() : ""}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
        {months.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-[13px] text-muted">
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-sm bg-brown/75" />
              {d.done}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-sm bg-champagne" />
              {d.open}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-sm bg-[#b4645a]/70" />
              {d.overdueLabel}
            </li>
            <li className="flex items-center gap-2">
              <Gem size={12} strokeWidth={1.5} aria-hidden="true" />
              {d.journeyDay}
            </li>
          </ul>
        )}
      </Panel>
    </div>
  );
}
