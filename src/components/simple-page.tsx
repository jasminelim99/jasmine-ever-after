import type { ReactNode } from "react";

/** Quiet text page: a serif title and a short body on ivory. */
export function SimplePage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mx-auto max-w-[760px] px-5 pt-20 pb-28 sm:px-8 lg:pt-28">
      <h1 className="rise text-h2">{title}</h1>
      <div aria-hidden="true" className="rise rise-2 mt-6 h-px w-16 bg-taupe" />
      <div className="rise rise-2 mt-8 space-y-5 text-[17px] leading-relaxed text-muted">{children}</div>
    </section>
  );
}
