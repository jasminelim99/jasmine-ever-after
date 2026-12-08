"use client";

import clsx from "clsx";
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { X } from "lucide-react";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";

export function Button({
  variant = "solid",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: "solid" | "outline" | "quiet" | "danger"; size?: "sm" | "md" }) {
  return (
    <button
      type="button"
      {...props}
      className={clsx(
        buttonBase,
        size === "sm" ? "min-h-10 px-5 text-[14px]" : "px-7",
        variant === "danger" ? "border border-[#b4645a]/40 text-[#9a4b41] hover:bg-[#9a4b41] hover:text-paper" : buttonStyles[variant],
        variant === "quiet" && "min-h-10 px-1",
        "disabled:pointer-events-none disabled:opacity-40",
        className,
      )}
    />
  );
}

/** Page title for every planner screen: serif headline, one line, one primary action. */
export function PageHeader({ title, line, action }: { title: string; line?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div>
        <h1 className="rise text-[clamp(2.4rem,4.6vw,3.8rem)] leading-[1.02]">{title}</h1>
        {line && <p className="rise rise-2 mt-3 text-[16px] text-muted">{line}</p>}
      </div>
      {action && <div className="rise rise-2">{action}</div>}
    </div>
  );
}

/** A row of key figures separated by hairlines (not boxes). */
export function Ledger({ items }: { items: { label: string; value: ReactNode; hint?: string; tone?: "warn" }[] }) {
  return (
    <dl className="mt-10 grid grid-cols-2 border-y border-line md:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
      {items.map((it, i) => (
        <div
          key={it.label}
          className={clsx(
            "px-1 py-6 md:px-6 md:first:pl-0",
            i % 2 === 1 && "pl-5 max-md:border-l max-md:border-line",
            i >= 2 && "max-md:border-t max-md:border-line",
            i > 0 && "md:border-l md:border-line",
            items.length % 2 === 1 && i === items.length - 1 && "max-md:col-span-2 max-md:border-l-0 max-md:pl-1",
          )}
        >
          <dt className="text-[13px] text-muted">{it.label}</dt>
          <dd className={clsx("mt-2 font-serif text-[30px] leading-none lining-nums tabular-nums sm:text-[36px]", it.tone === "warn" && "text-[#9a4b41]")}>
            {it.value}
          </dd>
          {it.hint && <p className="mt-2 text-[12px] text-muted">{it.hint}</p>}
        </div>
      ))}
    </dl>
  );
}

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-taupe/80 px-6 py-14 text-center">
      <p className="mx-auto max-w-sm font-serif text-[22px] leading-snug text-muted">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

const control =
  "w-full min-h-12 rounded-soft border border-line bg-paper px-4 text-[16px] text-brown placeholder:text-muted/70 transition-colors focus:border-brown/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-brown/40";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: (id: string) => ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[14px] text-muted">
        {label}
        {hint && <span className="ml-1 text-[12px] opacity-80">({hint})</span>}
      </label>
      {children(id)}
    </div>
  );
}

export function TextInput({ className, ...props }: ComponentProps<"input">) {
  return <input type="text" {...props} className={clsx(control, className)} />;
}

export function TextArea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea rows={3} {...props} className={clsx(control, "py-3", className)} />;
}

export const selectChevron =
  "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%237b6b5e%22 stroke-width=%221.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_1rem_center] bg-no-repeat pr-10";

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select
      {...props}
      className={clsx(
        control,
        selectChevron,
        className,
      )}
    >
      {children}
    </select>
  );
}

/** Amount field: accepts "12,500" or "12500.50"; empty means unknown. */
export function MoneyInput({ prefix, ...props }: ComponentProps<"input"> & { prefix: string }) {
  return (
    <div className="relative">
      <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[15px] text-muted">
        {prefix}
      </span>
      <input type="text" inputMode="decimal" autoComplete="off" {...props} className={clsx(control, "pl-12 lining-nums tabular-nums")} />
    </div>
  );
}

export function parseAmount(value: FormDataEntryValue | null): number | null {
  const s = String(value ?? "").replace(/[,\s]/g, "").replace(/^RM/i, "");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

/** A native dialog: focus is trapped, Escape closes, the page behind is inert. */
export function Modal({
  open,
  onClose,
  title,
  closeLabel,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-label={title}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(600px,calc(100%-1.5rem))] overflow-y-auto rounded-card bg-paper p-0 text-brown shadow-float backdrop:bg-brown/25 backdrop:backdrop-blur-[3px] open:animate-[rise_0.5s_var(--ease-lux)_both]"
    >
      {open && (
        <div className="p-6 sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-[30px] leading-tight">{title}</h2>
            <button type="button" onClick={onClose} aria-label={closeLabel} className="-mt-1 -mr-2 inline-flex size-11 items-center justify-center rounded-full hover:bg-beige">
              <X size={20} strokeWidth={1.5} />
            </button>
          </div>
          <div className="mt-6">{children}</div>
        </div>
      )}
    </dialog>
  );
}

export function FormActions({ cancel, save, onCancel, extra }: { cancel: string; save: string; onCancel: () => void; extra?: ReactNode }) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
      <div>{extra}</div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onCancel}>
          {cancel}
        </Button>
        <Button type="submit">{save}</Button>
      </div>
    </div>
  );
}

/** Small round icon button for row actions. */
export function IconButton({ label, children, className, ...props }: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={clsx("inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-beige hover:text-brown", className)}
    >
      {children}
    </button>
  );
}
