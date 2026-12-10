"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, CalendarHeart, Check, Mail, MessageCircle, PencilLine } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import { intlLocale, type Locale } from "@/i18n/config";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";
import { budgets, celebrationTypes, planningStatuses, services, styles, type Service, type Style } from "@/lib/enquiry/options";
import { emptyDraft, stepErrors, stepFields, todayISO, toEnquiryInput, validateDraft, type Draft, type Errors, type Step } from "@/lib/enquiry/schema";
import { formatPhone, normalisePhone } from "@/lib/enquiry/phone";
import { buildWhatsAppMessage, whatsappLink } from "@/lib/enquiry/whatsapp";
import { emptyPlan } from "@/lib/plan/sample";
import { savePlan, usePlanState } from "@/lib/plan/store";
import { ChoiceCard, Input, Question, control } from "./controls";

type A = Dictionary["assessment"];
type Outcome =
  | { kind: "editing" }
  | { kind: "sending" }
  | { kind: "saved"; reference: string }
  | { kind: "not_configured" }
  | { kind: "error" | "rate_limited" | "offline" };

const numbered = [1, 2, 3, 4] as const;
const noSubscribe = () => () => {};
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));

export function Assessment({
  a,
  locale,
  businessNumber,
  privacyHref,
  plannerHref,
  homeHref,
  contact,
}: {
  a: A;
  locale: Locale;
  /** From site configuration; null when no business number has been set. */
  businessNumber: string | null;
  privacyHref: string;
  plannerHref: string;
  homeHref: string;
  /** The business's own contact details, from the central business configuration. */
  contact: { phone: string; email: string; whatsappHref: string; mailHref: string };
}) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [step, setStep] = useState<Step>(1);
  const [errors, setErrors] = useState<Errors>({});
  const [returnToReview, setReturnToReview] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>({ kind: "editing" });
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const isSaved = outcome.kind === "saved";
  // Bring the new step into view and give it focus, so keyboard and screen-reader users land on it.
  useEffect(() => {
    if (!moved.current) return;
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    heading.current?.focus({ preventScroll: true });
  }, [step, isSaved]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const toggle = <T extends Service | Style>(key: "services" | "styles", value: T) => {
    const list = draft[key] as T[];
    set(key, (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]) as Draft[typeof key]);
  };
  const go = (to: Step) => {
    moved.current = true;
    setErrors({});
    setStep(to);
  };
  // Read the date in the browser only, so the page can be prerendered.
  const today = useSyncExternalStore(noSubscribe, todayISO, () => "");
  const err = (key: keyof Draft) => (errors[key] ? a.errors[errors[key]] : undefined);
  const described = (id: string, key: keyof Draft, hint?: boolean) =>
    errors[key] ? `${id}-error` : hint ? `${id}-hint` : undefined;

  function check(s: Step): boolean {
    const found = stepErrors(s, draft, today);
    setErrors(found);
    if (Object.keys(found).length === 0) return true;
    // Focus the first question that needs attention.
    requestAnimationFrame(() => {
      const first = document.querySelector<HTMLElement>("[aria-invalid='true'], fieldset[aria-describedby$='-error'] input");
      first?.focus();
    });
    return false;
  }

  function next() {
    if (step === "review") return;
    if (!check(step)) return;
    if (returnToReview || step === 4) {
      setReturnToReview(false);
      go("review");
    } else go((step + 1) as Step);
  }

  function back() {
    if (step === "review") go(4);
    else if (step > 1) go((step - 1) as Step);
  }

  async function submit() {
    if (!check("review")) return;
    const all = validateDraft(draft, today);
    const firstStep = numbered.find((n) => (Object.keys(stepErrors(n, draft, today)).length > 0));
    if (Object.keys(all).length && firstStep) {
      go(firstStep);
      return;
    }
    moved.current = true;
    setOutcome({ kind: "sending" });
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...draft, locale }),
      });
      const body = (await res.json().catch(() => ({}))) as { code?: string; reference?: string; errors?: Errors };
      if (res.ok && body.code === "saved" && body.reference) setOutcome({ kind: "saved", reference: body.reference });
      else if (res.status === 503) setOutcome({ kind: "not_configured" });
      else if (res.status === 429) setOutcome({ kind: "rate_limited" });
      else if (res.status === 422 && body.errors) {
        setOutcome({ kind: "editing" });
        const s = numbered.find((n) => Object.keys(body.errors!).some((k) => (stepFields[n] as readonly string[]).includes(k)));
        if (s) {
          go(s);
          setErrors(body.errors);
        }
      } else setOutcome({ kind: "error" });
    } catch {
      setOutcome({ kind: "offline" });
    }
  }

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(intlLocale[locale], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const message = (reference?: string) =>
    buildWhatsAppMessage(toEnquiryInput(draft, locale, today), { ...a.whatsapp, options: a.options }, { reference, formatDate });

  if (outcome.kind === "saved") {
    return (
      <div ref={top} className="scroll-mt-28">
        <Saved
          a={a}
          headingRef={heading}
          reference={outcome.reference}
          waHref={businessNumber ? whatsappLink(businessNumber, message(outcome.reference)) : null}
          draft={draft}
          plannerHref={plannerHref}
          homeHref={homeHref}
        />
      </div>
    );
  }

  const index = step === "review" ? 5 : step;
  const stepKey = step === "review" ? "review" : (["about", "wedding", "needs", "budget"] as const)[step - 1];
  const sending = outcome.kind === "sending";

  return (
    <div ref={top} className="scroll-mt-28 lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start lg:gap-8">
      {/* Desktop and iPad landscape: a champagne step rail, like the planner's sidebar */}
      <aside className="sticky top-28 hidden flex-col rounded-card border border-line/70 bg-[linear-gradient(180deg,var(--color-paper)_0%,var(--color-cream)_45%,var(--color-champagne-soft)_100%)] p-6 shadow-paper lg:flex">
        <p className="text-[12px] font-medium tracking-[0.16em] text-muted uppercase">{a.rail.title}</p>
        <ol className="mt-5 space-y-1.5">
          {[...a.stepNames, a.rail.review].map((name, i) => {
            const n = i + 1;
            const done = n < index;
            const current = n === index;
            return (
              <li
                key={name}
                aria-current={current ? "step" : undefined}
                className={clsx(
                  "flex min-h-11 items-center gap-3 rounded-full px-3.5 text-[15px] transition-[background-color,box-shadow,color] duration-500",
                  current ? "bg-paper text-brown shadow-[0_10px_24px_-16px_rgb(81_68_59/0.55)]" : done ? "text-brown" : "text-muted",
                )}
              >
                <span
                  aria-hidden="true"
                  className={clsx(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] lining-nums transition-colors duration-500",
                    done ? "bg-gold text-paper" : current ? "bg-brown text-ivory" : "border border-gold/60 text-muted",
                  )}
                >
                  {done ? <Check size={12} strokeWidth={2.6} /> : n}
                </span>
                {name}
              </li>
            );
          })}
        </ol>
        <div className="mt-8 border-t border-line pt-6">
          <p className="font-serif text-[20px] leading-snug">{a.rail.help}</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{a.rail.helpLine}</p>
          <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="mt-4 flex min-h-10 items-center gap-2.5 text-[14px] text-brown">
            <MessageCircle size={16} strokeWidth={1.5} className="text-gold" aria-hidden="true" />
            <span className="ink-link lining-nums">{contact.phone}</span>
          </a>
          <a href={contact.mailHref} className="flex min-h-10 items-center gap-2.5 text-[14px] text-brown">
            <Mail size={16} strokeWidth={1.5} className="text-gold" aria-hidden="true" />
            <span className="ink-link break-all">{contact.email}</span>
          </a>
        </div>
      </aside>

      <div>
      {/* Phones and iPad portrait: progress bars across the top */}
      <div className="mb-8 sm:mb-10 lg:hidden">
        <p className="text-[13px] font-medium tracking-[0.08em] text-muted uppercase" aria-live="polite">
          {step === "review" ? a.reviewStep : fill(a.stepOf, { n: step, total: 4 })}
        </p>
        <ol className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
          {a.stepNames.map((name, i) => {
            const n = i + 1;
            const done = n < index;
            const current = n === index;
            return (
              <li key={name} aria-current={current ? "step" : undefined}>
                <span className="block h-[3px] overflow-hidden rounded-full bg-champagne">
                  <span className={clsx("block h-full rounded-full bg-[linear-gradient(90deg,var(--color-gold),var(--color-brown))] transition-[width] duration-700", done || current ? "w-full" : "w-0")} />
                </span>
                <span className={clsx("mt-2.5 hidden items-center gap-1.5 text-[13px] sm:flex", current ? "text-brown" : "text-muted")}>
                  {done && (
                    <span aria-hidden="true" className="flex size-4 items-center justify-center rounded-full bg-gold text-paper">
                      <Check size={10} strokeWidth={2.6} />
                    </span>
                  )}
                  {name}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step === "review") submit();
          else next();
        }}
        className="overflow-hidden rounded-card border border-line bg-paper p-6 shadow-paper sm:p-10 lg:p-12"
      >
        <header className="-mx-6 -mt-6 border-b border-line bg-[linear-gradient(135deg,var(--color-champagne-soft)_0%,var(--color-cream)_55%,var(--color-paper)_100%)] px-6 pt-7 pb-7 sm:-mx-10 sm:-mt-10 sm:px-10 sm:pt-10 lg:-mx-12 lg:-mt-12 lg:px-12 lg:pt-12">
          {step !== "review" && <p aria-hidden="true" className="mb-3 font-serif text-[30px] leading-none text-gold lining-nums">{String(step).padStart(2, "0")}</p>}
          <h2 ref={heading} tabIndex={-1} className="text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.08] focus:outline-none">
            {a.steps[stepKey].title}
          </h2>
          <p className="mt-2 text-[15px] text-muted">{a.steps[stepKey].line}</p>
        </header>

        {Object.values(errors).some(Boolean) && (
          <p role="alert" className="mt-6 rounded-soft bg-[#9a4b41]/[0.07] px-4 py-3 text-[14px] text-[#9a4b41]">
            {a.errors.summary}
          </p>
        )}

        {/* Honeypot: hidden from people, tempting to bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={draft.website} onChange={(e) => set("website", e.target.value)} />
          </label>
        </div>

        <div className="mt-8 space-y-8">
          {step === 1 && (
            <div className="grid gap-x-6 gap-y-7 sm:grid-cols-2">
              <Question id="brideName" label={a.fields.brideName.label} required error={err("brideName")}>
                <Input id="brideName" autoComplete="name" value={draft.brideName} onChange={(e) => set("brideName", e.target.value)} placeholder={a.fields.brideName.placeholder} invalid={!!errors.brideName} aria-required="true" aria-describedby={described("brideName", "brideName")} maxLength={80} />
              </Question>
              <Question id="groomName" label={a.fields.groomName.label} required error={err("groomName")}>
                <Input id="groomName" value={draft.groomName} onChange={(e) => set("groomName", e.target.value)} placeholder={a.fields.groomName.placeholder} invalid={!!errors.groomName} aria-required="true" aria-describedby={described("groomName", "groomName")} maxLength={80} />
              </Question>
              <Question id="whatsapp" label={a.fields.whatsapp.label} required hint={a.fields.whatsapp.hint} error={err("whatsapp")}>
                <Input id="whatsapp" type="tel" inputMode="tel" autoComplete="tel" value={draft.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder={a.fields.whatsapp.placeholder} invalid={!!errors.whatsapp} aria-required="true" aria-describedby={described("whatsapp", "whatsapp", true)} maxLength={24} />
              </Question>
              <Question id="email" label={a.fields.email.label} optionalLabel={a.optional} error={err("email")}>
                <Input id="email" type="email" inputMode="email" autoComplete="email" value={draft.email} onChange={(e) => set("email", e.target.value)} placeholder={a.fields.email.placeholder} invalid={!!errors.email} aria-describedby={described("email", "email")} maxLength={120} />
              </Question>
            </div>
          )}

          {step === 2 && (
            <>
              <div className="grid gap-x-6 gap-y-7 sm:grid-cols-2">
                <Question id="location" label={a.fields.location.label} required error={err("location")}>
                  <Input id="location" value={draft.location} onChange={(e) => set("location", e.target.value)} placeholder={a.fields.location.placeholder} invalid={!!errors.location} aria-required="true" aria-describedby={described("location", "location")} maxLength={120} />
                </Question>
                <Question id="weddingDate" label={a.fields.weddingDate.label} required={!draft.dateUndecided} error={err("weddingDate")}>
                  <Input id="weddingDate" type="date" min={today || undefined} value={draft.dateUndecided ? "" : draft.weddingDate} disabled={draft.dateUndecided} onChange={(e) => set("weddingDate", e.target.value)} invalid={!!errors.weddingDate} aria-required={!draft.dateUndecided} aria-describedby={described("weddingDate", "weddingDate")} className="appearance-none" />
                  <label className="mt-3 flex min-h-10 cursor-pointer items-center gap-3 text-[14px] text-muted">
                    <input type="checkbox" checked={draft.dateUndecided} onChange={(e) => set("dateUndecided", e.target.checked)} className="size-4.5 accent-brown" />
                    {a.fields.dateUndecided}
                  </label>
                </Question>
                <Question id="guests" label={a.fields.guests.label} required error={err("guests")}>
                  <div className="relative">
                    <Input id="guests" inputMode="numeric" pattern="[0-9]*" value={draft.guests} onChange={(e) => set("guests", e.target.value.replace(/[^\d]/g, "").slice(0, 4))} placeholder={a.fields.guests.placeholder} invalid={!!errors.guests} aria-required="true" aria-describedby={described("guests", "guests")} className="pr-24 lining-nums tabular-nums" />
                    <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[14px] text-muted">
                      {a.fields.guests.suffix}
                    </span>
                  </div>
                </Question>
                <Question id="venue" label={a.fields.venue.label} optionalLabel={a.optional} error={err("venue")}>
                  <Input id="venue" value={draft.venue} onChange={(e) => set("venue", e.target.value)} placeholder={a.fields.venue.placeholder} invalid={!!errors.venue} aria-describedby={described("venue", "venue")} maxLength={160} />
                </Question>
              </div>
              <Question id="celebration" as="legend" label={a.fields.celebration.label} required error={err("celebration")}>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {celebrationTypes.map((c) => (
                    <ChoiceCard key={c} compact type="radio" name="celebration" value={c} checked={draft.celebration === c} onChange={() => set("celebration", c)}>
                      {a.options.celebration[c]}
                    </ChoiceCard>
                  ))}
                </div>
                {draft.celebration === "other" && (
                  <div className="mt-4 max-w-md">
                    <Question id="celebrationOther" label={a.fields.celebrationOther.label} required error={err("celebrationOther")}>
                      <Input id="celebrationOther" value={draft.celebrationOther} onChange={(e) => set("celebrationOther", e.target.value)} placeholder={a.fields.celebrationOther.placeholder} invalid={!!errors.celebrationOther} aria-required="true" maxLength={60} />
                    </Question>
                  </div>
                )}
              </Question>
            </>
          )}

          {step === 3 && (
            <>
              <Question id="services" as="legend" label={a.fields.services.label} required hint={a.fields.services.hint} error={err("services")}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {services.map((s) => (
                    <ChoiceCard key={s} type="checkbox" name="services" value={s} checked={draft.services.includes(s)} onChange={() => toggle("services", s)}>
                      {a.options.services[s]}
                    </ChoiceCard>
                  ))}
                </div>
                <Count n={draft.services.length} label={a.selected} />
              </Question>
              <Question id="styles" as="legend" label={a.fields.styles.label} optionalLabel={a.optional} hint={a.fields.styles.hint} error={err("styles")}>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {styles.map((s) => (
                    <ChoiceCard key={s} compact type="checkbox" name="styles" value={s} checked={draft.styles.includes(s)} onChange={() => toggle("styles", s)}>
                      {a.options.styles[s]}
                    </ChoiceCard>
                  ))}
                </div>
                <Count n={draft.styles.length} label={a.selected} />
              </Question>
            </>
          )}

          {step === 4 && (
            <>
              <Question id="budget" as="legend" label={a.fields.budget.label} required error={err("budget")}>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {budgets.map((b) => (
                    <ChoiceCard key={b} compact type="radio" name="budget" value={b} checked={draft.budget === b} onChange={() => set("budget", b)}>
                      {a.options.budget[b]}
                    </ChoiceCard>
                  ))}
                </div>
              </Question>
              <Question id="planningStatus" as="legend" label={a.fields.planningStatus.label} required error={err("planningStatus")}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {planningStatuses.map((p) => (
                    <ChoiceCard key={p} compact type="radio" name="planningStatus" value={p} checked={draft.planningStatus === p} onChange={() => set("planningStatus", p)}>
                      {a.options.planningStatus[p]}
                    </ChoiceCard>
                  ))}
                </div>
              </Question>
              <Question id="notes" label={a.fields.notes.label} optionalLabel={a.optional} error={err("notes")}>
                <textarea id="notes" rows={5} value={draft.notes} onChange={(e) => set("notes", e.target.value)} placeholder={a.fields.notes.placeholder} maxLength={2000} aria-invalid={!!errors.notes || undefined} className={clsx(control, "border-line py-3.5 leading-relaxed")} />
                <p className="mt-1.5 text-right text-[12px] text-muted lining-nums tabular-nums">{draft.notes.length} / 2000</p>
              </Question>
            </>
          )}

          {step === "review" && (
            <Review a={a} draft={draft} formatDate={formatDate} onEdit={(s) => { setReturnToReview(true); go(s); }} />
          )}
        </div>

        {step === "review" && (
          <div className="mt-10 border-t border-line pt-8">
            <label className={clsx("flex cursor-pointer gap-3.5 text-[15px] leading-relaxed", errors.consent && "text-[#9a4b41]")}>
              <input type="checkbox" checked={draft.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={!!errors.consent || undefined} aria-describedby={errors.consent ? "consent-error" : undefined} className="mt-1 size-4.5 shrink-0 accent-brown" />
              <span>
                {a.fields.consent} <span aria-hidden="true" className="text-[#9a4b41]">*</span>
              </span>
            </label>
            {errors.consent && <p id="consent-error" role="alert" className="mt-2 pl-8 text-[13px] text-[#9a4b41]">{a.errors.consent}</p>}
            <p className="mt-4 pl-8 text-[13px] text-muted">
              {a.privacy}{" "}
              <Link href={privacyHref} className="ink-link">
                {a.privacyLink}
              </Link>
            </p>

            {(outcome.kind === "not_configured" || outcome.kind === "error" || outcome.kind === "rate_limited" || outcome.kind === "offline") && (
              <Problem a={a} kind={outcome.kind} waHref={outcome.kind === "not_configured" && businessNumber ? whatsappLink(businessNumber, message()) : null} />
            )}
          </div>
        )}

        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-line pt-7 sm:flex-row sm:items-center sm:justify-between">
          {step !== 1 ? (
            <button type="button" onClick={back} disabled={sending} className={clsx(buttonBase, buttonStyles.outline, "px-7 disabled:opacity-40")}>
              <ArrowLeft size={17} strokeWidth={1.5} aria-hidden="true" />
              {a.back}
            </button>
          ) : (
            <span className="hidden sm:block" />
          )}
          <button type="submit" disabled={sending} className={clsx(buttonBase, buttonStyles.solid, "px-8 disabled:opacity-60")}>
            {step === "review" ? (sending ? a.submitting : outcome.kind === "editing" ? a.submit : a.result.retry) : returnToReview ? a.toReview : step === 4 ? a.toReview : a.next}
            {!sending && <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />}
          </button>
        </div>
      </form>

      <p className="mt-6 text-center text-[14px] leading-relaxed text-muted lg:hidden">
        {a.rail.help}{" "}
        <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="ink-link whitespace-nowrap text-brown lining-nums">
          WhatsApp {contact.phone}
        </a>
        {" · "}
        <a href={contact.mailHref} className="ink-link whitespace-nowrap text-brown">{contact.email}</a>
      </p>
      </div>
    </div>
  );
}

function Count({ n, label }: { n: number; label: string }) {
  return (
    <p className={clsx("mt-3 text-[13px] text-muted transition-opacity", n ? "opacity-100" : "opacity-0")} aria-live="polite">
      {n ? fill(label, { n }) : " "}
    </p>
  );
}

function Review({ a, draft, formatDate, onEdit }: { a: A; draft: Draft; formatDate: (iso: string) => string; onEdit: (s: Step) => void }) {
  const f = a.whatsapp.fields;
  const none = a.whatsapp.none;
  const phone = normalisePhone(draft.whatsapp);
  const sections: { step: 1 | 2 | 3 | 4; rows: [string, string][] }[] = [
    { step: 1, rows: [[f.bride, draft.brideName], [f.groom, draft.groomName], [f.whatsapp, phone ? formatPhone(phone) : draft.whatsapp], [f.email, draft.email || none]] },
    {
      step: 2,
      rows: [
        [f.location, draft.location],
        [f.date, draft.dateUndecided || !draft.weddingDate ? a.whatsapp.undecided : formatDate(draft.weddingDate)],
        [f.celebration, draft.celebration === "other" ? draft.celebrationOther : draft.celebration ? a.options.celebration[draft.celebration] : none],
        [f.guests, draft.guests],
        [f.venue, draft.venue || none],
      ],
    },
    { step: 3, rows: [[f.services, draft.services.map((s) => a.options.services[s]).join(" · ") || none], [f.styles, draft.styles.map((s) => a.options.styles[s]).join(" · ") || none]] },
    {
      step: 4,
      rows: [
        [f.budget, draft.budget ? a.options.budget[draft.budget] : none],
        [f.status, draft.planningStatus ? a.options.planningStatus[draft.planningStatus] : none],
        [f.notes, draft.notes.trim() || none],
      ],
    },
  ];
  return (
    <div className="divide-y divide-line">
      {sections.map((s) => (
        <section key={s.step} className="py-6 first:pt-0">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-sans text-[13px] font-medium tracking-[0.08em] text-muted uppercase">{a.stepNames[s.step - 1]}</h3>
            <button type="button" onClick={() => onEdit(s.step)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-[14px] text-brown transition-colors hover:bg-beige">
              <PencilLine size={15} strokeWidth={1.5} aria-hidden="true" />
              {a.edit}
              <span className="sr-only">: {a.stepNames[s.step - 1]}</span>
            </button>
          </div>
          <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {s.rows.map(([label, value]) => (
              <div key={label} className={clsx(value.length > 60 && "sm:col-span-2")}>
                <dt className="text-[13px] text-muted">{label}</dt>
                <dd className="mt-0.5 text-[16px] break-words whitespace-pre-line">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

function Problem({ a, kind, waHref }: { a: A; kind: "not_configured" | "error" | "rate_limited" | "offline"; waHref: string | null }) {
  const r = a.result;
  const title = kind === "not_configured" ? r.notConfiguredTitle : r.errorTitle;
  const line =
    kind === "not_configured" ? (waHref ? r.notConfiguredLine : r.notConfiguredNoWa) : kind === "rate_limited" ? r.rateLimited : kind === "offline" ? r.offline : r.errorLine;
  return (
    <div role="alert" className="mt-8 rounded-soft border border-gold/40 bg-[linear-gradient(135deg,var(--color-champagne-soft),var(--color-cream))] p-5 sm:p-6">
      <p className="font-serif text-[22px] leading-snug">{title}</p>
      <p className="mt-2 text-[15px] text-muted">{line}</p>
      {waHref && (
        <>
          <a href={waHref} target="_blank" rel="noopener noreferrer" className={clsx(buttonBase, buttonStyles.solid, "mt-5 w-full px-7 sm:w-auto")}>
            <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
            {r.whatsappCta}
          </a>
          <p className="mt-3 text-[13px] text-muted">{r.whatsappNote}</p>
        </>
      )}
    </div>
  );
}

function Saved({
  a,
  headingRef,
  reference,
  waHref,
  draft,
  plannerHref,
  homeHref,
}: {
  a: A;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  reference: string;
  waHref: string | null;
  draft: Draft;
  plannerHref: string;
  homeHref: string;
}) {
  const r = a.result;
  const router = useRouter();
  const planState = usePlanState();
  const hasPlan = !!planState?.plan;
  const startPlanner = () => {
    if (!hasPlan) {
      savePlan(
        emptyPlan({
          partnerA: draft.brideName,
          partnerB: draft.groomName,
          date: draft.dateUndecided ? null : draft.weddingDate || null,
          venue: draft.venue.trim() || draft.location.trim(),
          totalBudget: null,
          withSuggestions: true,
          today: new Date(),
        }),
      );
    }
    router.push(plannerHref);
  };
  return (
    <div className="rounded-card border border-line bg-paper px-6 py-12 text-center shadow-paper sm:px-12 sm:py-16">
      <span aria-hidden="true" className="mx-auto flex size-16 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--color-champagne),var(--color-champagne-soft))] text-brown ring-1 ring-gold/40">
        <CalendarHeart size={26} strokeWidth={1.3} />
      </span>
      <h2 ref={headingRef} tabIndex={-1} className="mx-auto mt-7 max-w-xl text-[clamp(2rem,4vw,2.9rem)] leading-[1.08] focus:outline-none">
        {r.savedTitle}
      </h2>
      <p className="mx-auto mt-4 max-w-md text-[16px] leading-relaxed text-muted">{r.savedLine}</p>
      <p className="mx-auto mt-6 inline-flex items-center gap-3 rounded-full border border-gold/40 bg-champagne-soft px-5 py-2 text-[14px]">
        <span className="text-muted">{r.reference}</span>
        <span className="font-medium tracking-[0.06em] lining-nums">{reference}</span>
      </p>

      <div className="mx-auto mt-10 max-w-md border-t border-line pt-8">
        {waHref ? (
          <>
            <a href={waHref} target="_blank" rel="noopener noreferrer" className={clsx(buttonBase, buttonStyles.solid, "w-full px-7")}>
              <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
              {r.whatsappCta}
            </a>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">{r.whatsappNote}</p>
          </>
        ) : (
          <p className="text-[14px] leading-relaxed text-muted">{r.whatsappMissing}</p>
        )}
        <div className="mt-8 flex flex-col items-center gap-2">
          <button type="button" onClick={startPlanner} className={clsx(buttonBase, buttonStyles.outline, "w-full px-7")}>
            {r.planner}
            <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
          </button>
          {!hasPlan && <p className="text-[13px] text-muted">{r.plannerNote}</p>}
          <Link href={homeHref} className="ink-link mt-4 inline-flex min-h-10 items-center text-[14px]">
            {r.home}
          </Link>
        </div>
      </div>
    </div>
  );
}
