import Link from "next/link";
import clsx from "clsx";
import type { ComponentProps } from "react";

type Variant = "solid" | "outline" | "light" | "quiet";

const styles: Record<Variant, string> = {
  solid: "bg-brown text-ivory hover:bg-charcoal",
  outline: "border border-brown/50 text-charcoal hover:border-charcoal hover:bg-charcoal hover:text-ivory",
  light: "bg-ivory text-charcoal hover:bg-champagne",
  quiet: "text-charcoal underline decoration-taupe underline-offset-[6px] hover:decoration-charcoal px-1",
};

export function ButtonLink({
  variant = "solid",
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return (
    <Link
      {...props}
      className={clsx(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-full text-[15px] font-medium tracking-wide whitespace-nowrap transition-colors duration-300",
        variant !== "quiet" && "px-7",
        styles[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}
