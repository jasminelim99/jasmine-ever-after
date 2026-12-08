"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { knowledgeAssistant, type ChatMessage } from "@/lib/assistant/types";

/** Sample questions answered live by the assistant, from the approved Q&A Index. */
export function AssistantDemo({ labels, locale }: { labels: Dictionary["assistant"]; locale: Locale }) {
  const [active, setActive] = useState(0);
  const [answers, setAnswers] = useState<Record<number, ChatMessage | "error">>({});
  const q = labels.questions[active];
  const answer = answers[active];

  useEffect(() => {
    if (answers[active]) return;
    let live = true;
    knowledgeAssistant
      .reply(labels.questions[active], locale)
      .then((r) => live && setAnswers((a) => ({ ...a, [active]: r })))
      .catch(() => live && setAnswers((a) => ({ ...a, [active]: "error" })));
    return () => {
      live = false;
    };
  }, [active, answers, labels.questions, locale]);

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
      <div key={active} className="rise mt-6 min-h-[168px] space-y-4" aria-live="polite">
        <p className="ml-auto w-fit max-w-[85%] rounded-[1.25rem] rounded-br-md bg-brown px-5 py-3 text-[15px] text-ivory">{q}</p>
        {!answer ? (
          <p className="flex w-fit gap-1.5 rounded-[1.25rem] rounded-bl-md bg-beige px-5 py-4" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 animate-pulse rounded-full bg-taupe" style={{ animationDelay: `${i * 160}ms` }} />
            ))}
          </p>
        ) : (
          <div>
            <p lang={answer !== "error" && answer.lang === "zh" ? "zh-Hans" : undefined} className="max-w-[92%] rounded-[1.25rem] rounded-bl-md bg-beige px-5 py-4 text-[15px] leading-relaxed">
              {answer === "error" ? labels.error : answer.text}
            </p>
            {answer !== "error" && answer.enquiry && (
              <Link href={href(locale, "/assessment")} className="mt-3 inline-flex min-h-10 items-center gap-2 text-[14px] text-brown ink-link">
                {answer.enquiry}
                <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </div>
      <p className="mt-7 text-[13px] text-muted">{labels.try}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {labels.questions.map((item, i) => (
          <button
            key={item}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={clsx(
              "min-h-11 rounded-full border px-4 text-left text-[14px] transition-colors duration-300",
              i === active ? "border-brown bg-brown/5" : "border-line bg-paper hover:border-taupe",
            )}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
