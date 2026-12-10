"use client";

import { useState, type FormEvent } from "react";
import { images } from "@/lib/images";
import { emptyPlan, samplePlan } from "@/lib/plan/sample";
import { savePlan } from "@/lib/plan/store";
import { Photo } from "@/components/ui/photo";
import { usePlanner } from "./context";
import { Button, Field, MoneyInput, TextInput, parseAmount } from "./ui";

/** First visit: a few details, or a sample wedding to explore. */
export function Setup() {
  const { t } = usePlanner();
  const s = t.app.setup;
  const [suggest, setSuggest] = useState(true);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    savePlan(
      emptyPlan({
        partnerA: String(f.get("partnerA") ?? ""),
        partnerB: String(f.get("partnerB") ?? ""),
        date: String(f.get("date") ?? "") || null,
        venue: String(f.get("venue") ?? ""),
        totalBudget: parseAmount(f.get("budget")),
        withSuggestions: suggest,
        today: new Date(),
      }),
    );
  };

  return (
    <div className="mx-auto grid max-w-[1320px] gap-10 px-5 pt-4 pb-24 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-20 lg:pt-10">
      <div className="unveil relative hidden min-h-[640px] overflow-hidden rounded-card bg-beige lg:block">
        <Photo image={images.couple} alt={s.alt} sizes="45vw" eager />
      </div>
      <div className="lg:py-8">
        <h1 className="rise text-[clamp(2.6rem,5vw,4.4rem)] leading-[1]">{s.title}</h1>
        <p className="rise rise-2 mt-4 text-[17px] text-muted">{s.line}</p>
        <form onSubmit={submit} className="rise rise-3 mt-10 grid gap-5 sm:grid-cols-2">
          <Field label={s.partnerA}>{(id) => <TextInput id={id} name="partnerA" required autoComplete="given-name" />}</Field>
          <Field label={s.partnerB}>{(id) => <TextInput id={id} name="partnerB" required />}</Field>
          <Field label={s.date} hint={t.app.common.optional}>
            {(id) => <TextInput id={id} name="date" type="date" />}
          </Field>
          <Field label={s.budget} hint={t.app.common.optional}>
            {(id) => <MoneyInput id={id} name="budget" prefix="RM" placeholder="80,000" />}
          </Field>
          <Field label={s.venue} hint={t.app.common.optional} className="sm:col-span-2">
            {(id) => <TextInput id={id} name="venue" />}
          </Field>
          <label className="flex cursor-pointer items-start gap-3 text-[15px] sm:col-span-2">
            <input
              type="checkbox"
              checked={suggest}
              onChange={(e) => setSuggest(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-[#51443b]"
            />
            {s.suggested}
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4 sm:col-span-2">
            <Button type="submit">{s.start}</Button>
            <span className="flex items-center gap-x-6">
              <span className="text-[14px] text-muted">{s.or}</span>
              <Button variant="quiet" onClick={() => savePlan(samplePlan(new Date()))}>
                {s.sample}
              </Button>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
