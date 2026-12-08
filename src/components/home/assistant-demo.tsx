"use client";

import { useState } from "react";
import clsx from "clsx";
import type { Dictionary } from "@/i18n/dictionaries";

/** A small, clearly labelled demonstration: tapping a question shows a sample answer. */
export function AssistantDemo({ labels }: { labels: Dictionary["assistant"] }) {
  const [active, setActive] = useState(0);
  const q = labels.questions[active];
  return (
    <div className="w-full max-w-[520px] rounded-[1.5rem] border border-white/70 bg-paper/85 p-6 shadow-float backdrop-blur-xl sm:p-8">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-5">
        <p className="flex items-center gap-3 font-serif text-[22px]">
          <span aria-hidden="true" className="relative flex size-2.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-taupe opacity-60 motion-reduce:hidden" />
            <span className="relative size-2.5 rounded-full bg-taupe" />
          </span>
          {labels.name}
        </p>
        <span className="rounded-full border border-line px-3 py-1 text-[12px] text-muted">{labels.demo}</span>
      </div>
      <div key={active} className="rise mt-6 space-y-4" aria-live="polite">
        <p className="ml-auto w-fit max-w-[85%] rounded-[1.25rem] rounded-br-md bg-brown px-5 py-3 text-[15px] text-ivory">{q.q}</p>
        <p className="max-w-[92%] rounded-[1.25rem] rounded-bl-md bg-beige px-5 py-4 text-[15px] leading-relaxed">{q.a}</p>
      </div>
      <p className="mt-7 text-[13px] text-muted">{labels.try}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {labels.questions.map((item, i) => (
          <button
            key={item.q}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={clsx(
              "min-h-11 rounded-full border px-4 text-left text-[14px] transition-colors duration-300",
              i === active ? "border-brown bg-brown/5" : "border-line bg-paper hover:border-taupe",
            )}
          >
            {item.q}
          </button>
        ))}
      </div>
    </div>
  );
}
