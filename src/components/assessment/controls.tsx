"use client";

import clsx from "clsx";
import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export const control =
  "w-full min-h-13 rounded-soft border bg-paper px-4 text-[16px] text-brown placeholder:text-muted/60 transition-[border-color,box-shadow] duration-300 focus:border-gold focus:shadow-[0_0_0_4px_rgb(180_159_139/0.22)] focus:outline-none disabled:bg-cream disabled:text-muted";

/** Label, the control, then a hint or the error underneath. */
export function Question({
  id,
  label,
  required,
  optionalLabel,
  hint,
  error,
  children,
  as = "label",
  className,
}: {
  id: string;
  label: string;
  required?: boolean;
  optionalLabel?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  /** "legend" when the question is a group of cards or checkboxes. */
  as?: "label" | "legend";
  className?: string;
}) {
  const heading = (
    <>
      {label}
      {required ? (
        <span aria-hidden="true" className="ml-1 text-[#9a4b41]">
          *
        </span>
      ) : (
        optionalLabel && <span className="ml-2 text-[12px] text-muted/80">({optionalLabel})</span>
      )}
    </>
  );
  const below = (
    <>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-2 text-[13px] leading-relaxed text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-[13px] text-[#9a4b41]" role="alert">
          {error}
        </p>
      )}
    </>
  );
  if (as === "legend") {
    return (
      <fieldset className={className} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}>
        <legend className="mb-3 text-[15px] font-medium text-brown">{heading}</legend>
        {children}
        {below}
      </fieldset>
    );
  }
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[15px] font-medium text-brown">
        {heading}
      </label>
      {children}
      {below}
    </div>
  );
}

export function Input({ invalid, className, ...props }: ComponentProps<"input"> & { invalid?: boolean }) {
  return (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      className={clsx(control, invalid ? "border-[#b4645a]/70" : "border-line", className)}
    />
  );
}

/** A selectable card: a checkbox (several answers) or a radio (one answer) dressed as a tile. */
export function ChoiceCard({
  type,
  name,
  value,
  checked,
  onChange,
  children,
  compact,
}: {
  type: "checkbox" | "radio";
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <label
      className={clsx(
        "group relative flex cursor-pointer items-center gap-3 rounded-soft border text-[15px] leading-snug transition-[background-color,border-color,box-shadow] duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brown/50",
        compact ? "min-h-12 px-4 py-2.5" : "min-h-15 px-4 py-3.5",
        checked
          ? "border-gold bg-[linear-gradient(135deg,var(--color-champagne-soft),var(--color-champagne))] shadow-[0_12px_26px_-18px_rgb(81_68_59/0.5)]"
          : "border-line bg-paper hover:border-gold/60 hover:bg-champagne-soft/60",
      )}
    >
      <input type={type} className="sr-only" name={name} value={value} checked={checked} onChange={onChange} />
      <span
        aria-hidden="true"
        className={clsx(
          "flex size-5 shrink-0 items-center justify-center border transition-colors duration-300",
          type === "radio" ? "rounded-full" : "rounded-[6px]",
          checked ? "border-brown bg-brown text-ivory" : "border-gold/70 bg-paper",
        )}
      >
        {checked && (type === "radio" ? <span className="size-1.5 rounded-full bg-ivory" /> : <Check size={13} strokeWidth={2.2} />)}
      </span>
      <span>{children}</span>
    </label>
  );
}
