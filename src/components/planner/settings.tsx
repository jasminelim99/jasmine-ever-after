"use client";

import { useState, type FormEvent } from "react";
import { Download, Trash2 } from "lucide-react";
import { currencySymbol } from "@/lib/format";
import { savePlan, updatePlan } from "@/lib/plan/store";
import { usePlanner } from "./context";
import { usePlan } from "./hooks";
import { Button, Field, MoneyInput, PageHeader, TextInput, parseAmount } from "./ui";

export function SettingsView() {
  const { locale, t } = usePlanner();
  const s = t.app.settings;
  const setup = t.app.setup;
  const c = t.app.common;
  const plan = usePlan();
  const [saved, setSaved] = useState(false);

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const str = (k: string) => String(f.get(k) ?? "").trim();
    const ok = updatePlan((p) => ({
      ...p,
      profile: {
        ...p.profile,
        partnerA: str("partnerA"),
        partnerB: str("partnerB"),
        date: str("date") || null,
        venue: str("venue"),
        totalBudget: parseAmount(f.get("budget")),
      },
    }));
    setSaved(ok);
  };

  const download = () => {
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jasmine-ever-after-plan-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const reset = () => {
    if (window.confirm(s.resetConfirm)) savePlan(null);
  };

  const p = plan.profile;
  return (
    <div className="max-w-3xl">
      <PageHeader title={t.app.nav.settings} line={s.line} />

      <section aria-labelledby="details">
        <h2 id="details" className="border-b border-brown/20 pb-3 text-h3">
          {s.details}
        </h2>
        <form onSubmit={save} onChange={() => setSaved(false)} className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label={setup.partnerA}>{(id) => <TextInput id={id} name="partnerA" required defaultValue={p.partnerA} />}</Field>
          <Field label={setup.partnerB}>{(id) => <TextInput id={id} name="partnerB" required defaultValue={p.partnerB} />}</Field>
          <Field label={setup.date} hint={c.optional}>{(id) => <TextInput id={id} name="date" type="date" defaultValue={p.date ?? ""} />}</Field>
          <Field label={setup.budget} hint={c.optional}>
            {(id) => <MoneyInput id={id} name="budget" prefix={currencySymbol(locale, p.currency)} defaultValue={p.totalBudget ?? ""} />}
          </Field>
          <Field label={setup.venue} hint={c.optional} className="sm:col-span-2">
            {(id) => <TextInput id={id} name="venue" defaultValue={p.venue} />}
          </Field>
          <div className="flex items-center gap-4 sm:col-span-2">
            <Button type="submit">{c.save}</Button>
            <p role="status" className="text-[14px] text-muted">
              {saved ? s.saved : ""}
            </p>
          </div>
        </form>
      </section>

      {p.photo && (
        <section aria-labelledby="photo" className="mt-16">
          <h2 id="photo" className="border-b border-brown/20 pb-3 text-h3">
            {s.photo}
          </h2>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element -- a local data URL */}
            <img src={p.photo} alt="" className="h-28 w-24 rounded-soft object-cover" />
            <div>
              <p className="text-[14px] text-muted">{s.photoHint}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => updatePlan((x) => ({ ...x, profile: { ...x.profile, photo: null } }))}>
                {s.removePhoto}
              </Button>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="data" className="mt-16">
        <h2 id="data" className="border-b border-brown/20 pb-3 text-h3">
          {s.data}
        </h2>
        <p className="mt-6 max-w-xl text-[15px] text-muted">{t.app.storage.detail}</p>
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <div>
            <Button variant="outline" onClick={download}>
              <Download size={16} strokeWidth={1.5} aria-hidden="true" />
              {s.export}
            </Button>
            <p className="mt-3 text-[13px] text-muted">{s.exportHint}</p>
          </div>
          <div>
            <Button variant="danger" onClick={reset}>
              <Trash2 size={16} strokeWidth={1.5} aria-hidden="true" />
              {s.reset}
            </Button>
            <p className="mt-3 text-[13px] text-muted">{s.resetHint}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
