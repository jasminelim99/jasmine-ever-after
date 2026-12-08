import Link from "next/link";
import clsx from "clsx";
import type { ComponentProps } from "react";

type Variant = "solid" | "outline" | "light" | "quiet";

export const buttonStyles: Record<Variant, string> = {
  solid: "bg-brown text-ivory hover:bg-[#3e332c] hover:shadow-[0_14px_30px_-14px_rgb(81_68_59/0.6)]",
  outline: "border border-brown/40 text-brown hover:border-brown hover:bg-brown hover:text-ivory",
  light: "bg-paper/90 text-brown backdrop-blur hover:bg-paper",
  quiet: "ink-link px-0.5 text-brown",
};

export const buttonBase =
  "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full text-[15px] font-medium tracking-[0.01em] whitespace-nowrap transition-[background-color,color,box-shadow,border-color,transform] duration-500 ease-[var(--ease-lux)] active:scale-[0.98]";

export function ButtonLink({
  variant = "solid",
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return (
    <Link
      {...props}
      className={clsx(buttonBase, variant !== "quiet" && "px-8", buttonStyles[variant], className)}
    >
      {children}
    </Link>
  );
}
