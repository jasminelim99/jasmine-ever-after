"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { ArrowUp, RotateCcw } from "lucide-react";
import { demoAssistant } from "@/lib/assistant/demo";
import { detectLanguage } from "@/lib/assistant/language";
import type { AssistantProvider, ChatMessage, PlanContext } from "@/lib/assistant/types";
import { countdown, guestCounts } from "@/lib/plan/selectors";
import { usePlanner } from "./context";
import { usePlan, useToday } from "./hooks";
import { Button, PageHeader } from "./ui";

/** Swapped for the AI Flow provider once its endpoint and key are configured. */
const provider: AssistantProvider = demoAssistant;

export function AssistantView() {
  const { locale, t } = usePlanner();
  const a = t.app.assistant;
  const plan = usePlan();
  const today = useToday();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  const cd = countdown(plan, today);
  const context: PlanContext = {
    attending: guestCounts(plan).confirmed,
    totalBudget: plan.profile.totalBudget,
    currency: plan.profile.currency,
    daysToGo: cd.kind === "future" ? cd.days : null,
  };

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, busy]);

  const ask = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    const history: ChatMessage[] = [...messages, { role: "user", text: q, lang: detectLanguage(q, locale) }];
    setMessages(history);
    setDraft("");
    setBusy(true);
    try {
      const reply = await provider.reply(history, context, locale);
      setMessages((m) => [...m, reply]);
    } finally {
      setBusy(false);
    }
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void ask(draft);
  };

  return (
    <div className="flex min-h-[calc(100svh-12rem)] flex-col">
      <PageHeader
        title={t.features.assistant.title}
        line={a.line}
        action={
          messages.length > 0 ? (
            <Button variant="outline" size="sm" onClick={() => setMessages([])}>
              <RotateCcw size={15} strokeWidth={1.5} aria-hidden="true" />
              {a.clear}
            </Button>
          ) : undefined
        }
      />
      {provider.mode === "demo" && (
        <p className="mt-6 mb-8 flex flex-wrap items-center gap-3 text-[14px] text-muted">
          <span className="rounded-full border border-taupe px-3 py-1 text-[12px] tracking-wide text-brown">{a.badge}</span>
          {a.demoNote}
        </p>
      )}

      <div className="flex flex-1 flex-col rounded-card border border-line bg-paper">
        <div className="flex-1 space-y-5 p-5 sm:p-8" aria-live="polite">
          <Bubble who={a.name} lang={locale}>
            {a.intro}
          </Bubble>
          {messages.map((m, i) => (
            <Bubble key={i} who={m.role === "user" ? a.you : a.name} mine={m.role === "user"} lang={m.lang}>
              {m.text}
            </Bubble>
          ))}
          {busy && (
            <p className="flex items-center gap-2 text-[14px] text-muted">
              <span className="flex gap-1" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-1.5 animate-pulse rounded-full bg-taupe" style={{ animationDelay: `${i * 160}ms` }} />
                ))}
              </span>
              {a.typing}
            </p>
          )}
          <div ref={end} />
        </div>

        {messages.length === 0 && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-4 sm:flex-wrap sm:px-8">
            {a.suggestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void ask(q)}
                className="min-h-11 shrink-0 rounded-full border border-line bg-ivory px-4 text-[14px] text-brown transition-colors hover:border-taupe"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={submit} className="flex items-end gap-3 border-t border-line p-3 sm:p-4">
          <label htmlFor="ask" className="sr-only">
            {a.placeholder}
          </label>
          <textarea
            id="ask"
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void ask(draft);
              }
            }}
            placeholder={a.placeholder}
            className="max-h-40 min-h-12 flex-1 resize-none bg-transparent px-3 py-3 text-[16px] outline-none placeholder:text-muted/70 [field-sizing:content]"
          />
          <button
            type="submit"
            disabled={!draft.trim() || busy}
            aria-label={a.send}
            className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-brown text-ivory transition-opacity disabled:opacity-30"
          >
            <ArrowUp size={19} strokeWidth={1.5} />
          </button>
        </form>
      </div>
    </div>
  );
}

function Bubble({ who, mine, lang, children }: { who: string; mine?: boolean; lang: string; children: string }) {
  return (
    <div className={clsx("flex flex-col", mine ? "items-end" : "items-start")}>
      <span className="mb-1.5 text-[12px] text-muted">{who}</span>
      <p
        lang={lang === "zh" ? "zh-Hans" : "en"}
        className={clsx(
          "max-w-[min(36rem,88%)] rounded-[1.1rem] px-5 py-3.5 text-[15px] leading-relaxed whitespace-pre-line",
          mine ? "rounded-br-sm bg-brown text-ivory" : "rounded-bl-sm bg-beige text-brown",
        )}
      >
        {children}
      </p>
    </div>
  );
}
