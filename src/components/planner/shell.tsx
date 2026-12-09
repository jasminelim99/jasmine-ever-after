"use client";

import { SwanMark } from "@/components/swan";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import type { ReactNode } from "react";
import { ArrowLeft, ShieldCheck, TriangleAlert } from "lucide-react";
import { featureIds, href, planPath } from "@/i18n/paths";
import { parseISODate } from "@/lib/plan/dates";
import { savePlan, usePlanState } from "@/lib/plan/store";
import { formatDate } from "@/lib/format";
import { images } from "@/lib/images";
import { Photo } from "@/components/ui/photo";
import { FeatureIcon } from "@/components/feature-icon";
import { LanguageSwitcher } from "@/components/language-switcher";
import { usePlanner } from "./context";
import { Setup } from "./setup";
import { Button } from "./ui";

function Rings({ className }: { className?: string }) {
  return (
    <svg width="34" height="22" viewBox="0 0 34 22" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="11" r="9.25" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="22" cy="11" r="9.25" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function PlannerShell({ children }: { children: ReactNode }) {
  const { locale, t } = usePlanner();
  const state = usePlanState();
  const pathname = usePathname();
  const items = [
    ...featureIds.map((id) => ({ id, label: t.features[id].short, to: href(locale, planPath[id]) })),
    { id: "settings", label: t.app.nav.settings, to: href(locale, "/plan/settings") },
  ];
  const isActive = (to: string) => (to === href(locale, "/plan") ? pathname === to : pathname.startsWith(to));
  const plan = state?.plan;
  const date = parseISODate(plan?.profile.date);
  const names = plan ? [plan.profile.partnerA, plan.profile.partnerB].filter(Boolean).join(" & ") : "";

  if (state && !plan) {
    return (
      <div className="min-h-screen">
        <header className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
          <Link href={href(locale)} className="inline-flex items-center gap-3">
            <Rings className="text-brown" />
            <span className="font-serif text-[21px] whitespace-nowrap">{t.brand}</span>
          </Link>
          <LanguageSwitcher locale={locale} label={t.nav.language} />
        </header>
        {!state.ok && <StorageWarning text={t.app.storage.unavailable} />}
        <Setup />
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:bg-[linear-gradient(to_right,var(--color-champagne-soft)_280px,transparent_280px)]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line/70 bg-[linear-gradient(180deg,var(--color-paper)_0%,var(--color-cream)_45%,var(--color-champagne-soft)_100%)] px-6 py-7 lg:flex">
        <Link href={href(locale)} className="inline-flex items-center gap-3">
          <Rings className="text-brown" />
          <span className="font-serif text-[21px] whitespace-nowrap">{t.brand}</span>
        </Link>
        <div className="mt-9 flex items-center gap-4 border-b border-line pb-6">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-full border-2 border-paper bg-beige shadow-[0_10px_24px_-14px_rgb(81_68_59/0.5)]">
            {plan?.profile.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo is a data URL in device storage
              <img src={plan.profile.photo} alt="" className="absolute inset-0 size-full object-cover" />
            ) : (
              <Photo image={images.reception} alt="" sizes="56px" />
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate font-serif text-[24px] leading-tight">{names || " "}</p>
            <p className="mt-0.5 text-[13px] text-muted">{date ? formatDate(date, locale) : " "}</p>
          </div>
        </div>
        <nav aria-label={t.app.nav.label} className="mt-5 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {items.map((it) => {
              const active = isActive(it.to);
              return (
                <li key={it.id}>
                  <Link
                    href={it.to}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "flex min-h-11 items-center gap-3.5 rounded-full px-4 text-[15px] transition-colors duration-300",
                      active ? "bg-paper font-medium text-brown shadow-[0_8px_20px_-14px_rgb(81_68_59/0.45)]" : "text-muted hover:bg-paper/70 hover:text-brown",
                    )}
                  >
                    <FeatureIcon id={it.id} size={19} />
                    {it.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="space-y-4 border-t border-line pt-5">
          <p className="flex gap-2.5 text-[12px] leading-snug text-muted">
            <ShieldCheck size={16} strokeWidth={1.5} className="mt-px shrink-0" aria-hidden="true" />
            <span>
              <span className="block font-medium text-brown">{t.app.storage.note}</span>
              {t.app.storage.detail}
            </span>
          </p>
          <div className="flex items-center justify-between">
            <Link href={href(locale)} className="inline-flex min-h-11 items-center gap-2 text-[13px] text-muted hover:text-brown">
              <ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" />
              {t.app.nav.site}
            </Link>
            <LanguageSwitcher locale={locale} label={t.nav.language} />
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-line/70 bg-ivory/90 backdrop-blur-md lg:hidden">
          <div className="flex h-16 items-center justify-between px-5 sm:px-8">
            <Link href={href(locale)} className="inline-flex items-center gap-2.5" aria-label={t.brand}>
              <Rings className="text-brown" />
              <span className="font-serif text-[19px] whitespace-nowrap">{t.brand}</span>
            </Link>
            <LanguageSwitcher locale={locale} label={t.nav.language} />
          </div>
          <nav aria-label={t.app.nav.label} className="no-scrollbar overflow-x-auto px-5 pb-3 sm:px-8">
            <ul className="flex gap-2">
              {items.map((it) => {
                const active = isActive(it.to);
                return (
                  <li key={it.id} className="shrink-0">
                    <Link
                      href={it.to}
                      aria-current={active ? "page" : undefined}
                      className={clsx(
                        "flex min-h-10 items-center gap-2 rounded-full border px-4 text-[14px] whitespace-nowrap",
                        active ? "border-brown bg-brown text-ivory" : "border-line bg-paper text-muted",
                      )}
                    >
                      <FeatureIcon id={it.id} size={16} />
                      {it.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </header>

        {state && !state.ok && <StorageWarning text={t.app.storage.unavailable} />}
        {plan?.sample && (
          <div className="border-b border-line bg-beige">
            <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8 lg:px-12">
              <p className="text-[14px] text-muted">{t.app.storage.sample}</p>
              <Button size="sm" variant="outline" onClick={() => savePlan(null)}>
                {t.app.storage.startOwn}
              </Button>
            </div>
          </div>
        )}

        <main className="mx-auto max-w-[1180px] px-5 pt-10 pb-24 sm:px-8 lg:px-12 lg:pt-14">
          {state === undefined ? (
            <div className="flex flex-col items-center py-28 text-center" aria-live="polite">
              <SwanMark size={104} priority className="swan-float shadow-paper" />
              <p className="swan-in mt-7 font-serif text-[22px] text-muted">{t.app.common.loading}</p>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}

function StorageWarning({ text }: { text: string }) {
  return (
    <div role="alert" className="flex items-center justify-center gap-2 bg-[#f6e6e1] px-5 py-3 text-center text-[14px] text-[#7c3d35]">
      <TriangleAlert size={16} strokeWidth={1.5} aria-hidden="true" />
      {text}
    </div>
  );
}
