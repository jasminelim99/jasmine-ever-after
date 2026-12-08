"use client";

import { useState } from "react";
import clsx from "clsx";
import type { Dictionary } from "@/i18n/dictionaries";

/** A small, clearly labelled demonstration: tapping a question shows a sample answer. */
export function AssistantDemo({ labels }: { labels: Dictionary["assistant"] }) {
  const [active, setActive] = useState(0);
  const q = labels.questions[active];
  return (
    <div className="rounded-[1.5rem] border border-line bg-ivory/95 p-5 shadow-soft backdrop-blur sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[14px] font-medium">
          <span aria-hidden="true" className="size-2 rounded-full bg-taupe" />
          {labels.name}
        </p>
        <span className="rounded-full bg-cream px-3 py-1 text-[12px] font-medium text-brown">{labels.demo}</span>
      </div>
      <div key={active} className="rise mt-5 space-y-3" aria-live="polite">
        <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brown px-4 py-3 text-[15px] text-ivory">{q.q}</p>
        <p className="max-w-[92%] rounded-2xl rounded-bl-md bg-cream px-4 py-3 text-[15px] leading-relaxed">{q.a}</p>
      </div>
      <p className="mt-6 text-[13px] text-brown">{labels.try}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {labels.questions.map((item, i) => (
          <button
            key={item.q}
            type="button"
            onClick={() => setActive(i)}
            aria-pressed={i === active}
            className={clsx(
              "min-h-11 rounded-full border px-4 text-left text-[14px] transition-colors",
              i === active ? "border-brown bg-champagne/60" : "border-line hover:border-brown",
            )}
          >
            {item.q}
          </button>
        ))}
      </div>
    </div>
  );
}
