import Link from "next/link";

/** Two fine interlocking rings beside the wordmark. */
export function Logo({ home, label }: { home: string; label: string }) {
  return (
    <Link href={home} className="group inline-flex items-center gap-3" aria-label={label}>
      <svg width="34" height="22" viewBox="0 0 34 22" fill="none" aria-hidden="true" className="text-brown">
        <circle cx="12" cy="11" r="9.25" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="22" cy="11" r="9.25" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <span className="font-serif text-[20px] leading-none whitespace-nowrap sm:text-[22px] font-medium tracking-tight text-charcoal">
        Jasmine Ever After
      </span>
    </Link>
  );
}
