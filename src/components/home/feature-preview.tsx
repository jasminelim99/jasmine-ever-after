import clsx from "clsx";
import { Check, Gem } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { formatMoney } from "@/lib/format";

/**
 * Small illustrations of each planning screen for the homepage index. They show the shape of
 * the real interface with sample content; they are decorative (aria-hidden by the caller).
 */
export function FeaturePreview({ id, dict, locale }: { id: string; dict: Dictionary; locale: Locale }) {
  const a = dict.app;
  const money = (n: number) => formatMoney(n, locale);
  const row = "flex items-center gap-3 border-b border-line/70 py-2.5 text-[13px] last:border-0";
  const pill = (text: string, dark?: boolean) => (
    <span className={clsx("ml-auto shrink-0 rounded-full px-2.5 py-0.5 text-[12px]", dark ? "bg-brown text-ivory" : "bg-beige text-muted")}>{text}</span>
  );

  switch (id) {
    case "dashboard":
      return (
        <div>
          <p className="text-[12px] tracking-[0.2em] text-muted uppercase">{a.dashboard.eyebrow}</p>
          <div className="mt-3 flex items-end gap-3">
            <span className="font-serif text-[64px] leading-[0.8] font-light lining-nums">186</span>
            <span className="pb-1 font-serif text-[18px] text-muted italic">{a.dashboard.daysToGo}</span>
          </div>
          <div className="relative mt-6 h-[3px] rounded-full bg-champagne">
            <div className="h-full w-[40%] rounded-full bg-[linear-gradient(90deg,#b49f8b,#51443b)]" />
            <span className="absolute top-1/2 left-[40%] size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-paper bg-brown" />
          </div>
          <div className="mt-2 flex justify-between text-[12px] text-muted">
            <span>{a.dashboard.journeyStart}</span>
            <span>{a.dashboard.journeyDay}</span>
          </div>
        </div>
      );
    case "budget": {
      const items: [string, number, string][] = [
        [a.budget.categories.venue, 22000, "#51443b"],
        [a.budget.categories.catering, 12400, "#8a7465"],
        [a.budget.categories.photography, 6800, "#b49f8b"],
      ];
      return (
        <div>
          <p className="font-serif text-[30px] leading-none lining-nums">{money(41200)}</p>
          <p className="mt-1 text-[12px] text-muted lining-nums">
            {a.dashboard.spent} / {money(80000)}
          </p>
          <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-champagne">
            {items.map(([k, n, c]) => (
              <div key={k} style={{ width: `${(n / 80000) * 100}%`, background: c }} />
            ))}
          </div>
          <ul className="mt-3">
            {items.map(([k, n, c]) => (
              <li key={k} className={row}>
                <span className="size-2 rounded-full" style={{ background: c }} />
                {k}
                <span className="ml-auto lining-nums">{money(n)}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    }
    case "guests":
      return (
        <ul>
          {[
            ["Daniel Lee", a.guests.statuses.confirmed, true],
            ["Wong Mei Fong", a.guests.statuses.confirmed, true],
            ["Ahmad Faiz", a.guests.statuses.invited, false],
            ["Grace Yeoh", a.guests.statuses.invited, false],
          ].map(([n, s, dark]) => (
            <li key={n as string} className={row}>
              <span className="flex size-7 items-center justify-center rounded-full bg-champagne font-serif text-[13px]">{(n as string)[0]}</span>
              {n as string}
              {pill(s as string, dark as boolean)}
            </li>
          ))}
        </ul>
      );
    case "checklist":
      return (
        <ul>
          {(["bookVenue", "bookPhotographer", "sendInvitations", "finalFitting"] as const).map((k, i) => (
            <li key={k} className={row}>
              <span className={clsx("flex size-[18px] items-center justify-center rounded-full border", i < 2 ? "border-brown bg-brown text-ivory" : "border-taupe")}>
                {i < 2 && <Check size={10} strokeWidth={2.5} />}
              </span>
              <span className={clsx(i < 2 && "text-muted line-through decoration-taupe")}>{a.checklist.templates[k]}</span>
            </li>
          ))}
        </ul>
      );
    case "vendors":
      return (
        <ul>
          {(
            [
              ["venue", "paid", true],
              ["photography", "deposit", false],
              ["florist", "deposit", false],
              ["makeup", "none", false],
            ] as const
          ).map(([c, s, dark]) => (
            <li key={c} className={row}>
              <span className="w-1 self-stretch rounded-full bg-taupe" />
              {a.vendors.categories[c]}
              {pill(a.vendors.statuses[s], dark)}
            </li>
          ))}
        </ul>
      );
    case "seating":
      return (
        <div className="flex items-center gap-6">
          <div className="relative size-[132px] shrink-0">
            <div className="absolute inset-[26px] flex items-center justify-center rounded-full border border-taupe bg-champagne-soft font-serif text-[15px]">
              {a.seating.defaultName.replace("{n}", "1")}
            </div>
            {Array.from({ length: 10 }, (_, i) => {
              const ang = (i / 10) * Math.PI * 2 - Math.PI / 2;
              return (
                <span
                  key={i}
                  className={clsx("absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full", i < 7 ? "bg-brown/80" : "border border-taupe bg-paper")}
                  style={{ left: `${50 + Math.cos(ang) * 44}%`, top: `${50 + Math.sin(ang) * 44}%` }}
                />
              );
            })}
          </div>
          <p className="text-[13px] text-muted lining-nums">{a.seating.seated.replace("{n}", "7").replace("{total}", "10")}</p>
        </div>
      );
    case "assistant":
      return (
        <div className="space-y-3">
          {/* A preview only: real answers are written from the approved Q&A when the couple asks. */}
          <p className="line-clamp-3 max-w-[92%] rounded-[1rem] rounded-bl-sm bg-beige px-4 py-3 text-[13px] leading-relaxed">{a.assistant.intro}</p>
          <p className="ml-auto w-fit max-w-[85%] rounded-[1rem] rounded-br-sm bg-brown px-4 py-2.5 text-[13px] text-ivory">{dict.assistant.questions[0]}</p>
        </div>
      );
    default:
      return <Gem size={28} strokeWidth={1} className="text-muted" />;
  }
}
