import type { Dictionary } from "@/i18n/dictionaries";

const offset = ["lg:mt-0", "lg:mt-20", "lg:mt-40"];

/** Three steps set in type alone: oversized numerals descending like a staircase. */
export function HowItWorks({ dict }: { dict: Dictionary }) {
  return (
    <section className="bg-paper py-24 lg:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <h2 className="reveal text-h2">{dict.how.title}</h2>
        <ol className="mt-14 grid gap-14 sm:grid-cols-3 sm:gap-8 lg:mt-20 lg:gap-14">
          {dict.how.steps.map((s, i) => (
            <li key={s.title} className={offset[i]}>
              <span aria-hidden="true" className="reveal block font-serif text-[clamp(6rem,11vw,10rem)] leading-[0.8] font-light text-taupe lining-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div aria-hidden="true" className="reveal mt-8 h-px w-full bg-line" />
              <h3 className="reveal mt-7 text-h3">{s.title}</h3>
              <p className="reveal mt-3 max-w-xs text-[16px] text-muted">{s.line}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
