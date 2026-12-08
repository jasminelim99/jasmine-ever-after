import clsx from "clsx";
import type { ReactNode } from "react";
import type { EnquiryStatus } from "@/lib/enquiry/options";
import type { PaymentStatus } from "@/lib/packages/types";

const tone: Record<EnquiryStatus, string> = {
  new: "bg-brown text-ivory border-brown",
  contacted: "bg-champagne-soft text-brown border-taupe/70",
  consultation: "bg-[#f3e6e1] text-[#7d4f44] border-[#e3cbc2]",
  proposal: "bg-beige text-brown border-taupe",
  confirmed: "bg-[#e7ede3] text-[#4f6648] border-[#cfdcc8]",
  closed: "bg-paper text-muted border-line",
};

export function StatusPill({ status, label }: { status: EnquiryStatus; label: string }) {
  return (
    <span className={clsx("inline-flex items-center rounded-full border px-3 py-1 text-[12px] font-medium whitespace-nowrap", tone[status])}>
      {label}
    </span>
  );
}

export function Notice({ title, children, tone: t = "info" }: { title: string; children?: ReactNode; tone?: "info" | "warn" }) {
  return (
    <div role={t === "warn" ? "alert" : undefined} className={clsx("rounded-card border p-6 sm:p-8", t === "warn" ? "border-taupe bg-paper" : "border-line bg-paper")}>
      <p className="font-serif text-[24px] leading-snug">{title}</p>
      {children && <div className="mt-3 space-y-3 text-[15px] text-muted">{children}</div>}
    </div>
  );
}

export function EnvList({ names }: { names: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {names.map((n) => (
        <li key={n}>
          <code className="rounded-md border border-line bg-cream px-2.5 py-1 text-[13px] text-brown">{n}</code>
        </li>
      ))}
    </ul>
  );
}

export const adminControl =
  "min-h-11 w-full rounded-soft border border-line bg-paper px-3.5 text-[15px] text-brown placeholder:text-muted/60 focus:border-brown/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-brown/40";

/** Switch between the team's two areas. */
export function AdminTabs({ items }: { items: { label: string; href: string; active: boolean }[] }) {
  return (
    <nav aria-label="Admin" className="mb-8 flex gap-1 overflow-x-auto border-b border-line">
      {items.map((t) => (
        <a
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={clsx(
            "-mb-px inline-flex min-h-11 shrink-0 items-center border-b-2 px-4 text-[15px] whitespace-nowrap transition-colors",
            t.active ? "border-brown text-brown" : "border-transparent text-muted hover:text-brown",
          )}
        >
          {t.label}
        </a>
      ))}
    </nav>
  );
}

const paymentTone: Record<PaymentStatus, string> = {
  not_purchased: "bg-paper text-muted border-line",
  interested: "bg-champagne-soft text-brown border-taupe/70",
  pending_payment: "bg-[#f3e6e1] text-[#7d4f44] border-[#e3cbc2]",
  paid: "bg-[linear-gradient(135deg,var(--color-champagne),var(--color-champagne-soft))] text-brown border-gold/60",
  activated: "bg-[#e7ede3] text-[#4f6648] border-[#cfdcc8]",
};

export function PaymentPill({ status, label }: { status: PaymentStatus; label: string }) {
  return (
    <span className={clsx("inline-flex items-center rounded-full border px-3 py-1 text-[12px] font-medium whitespace-nowrap", paymentTone[status])}>
      {label}
    </span>
  );
}
