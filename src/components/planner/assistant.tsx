"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import Link from "next/link";
import { ArrowRight, ArrowUp, RotateCcw } from "lucide-react";
import { replyLanguage } from "@/lib/assistant/kb/match";
import { knowledgeAssistant, type AssistantProvider, type ChatMessage } from "@/lib/assistant/types";
import { href } from "@/i18n/paths";
import { usePlanner } from "./context";
import { Button, PageHeader } from "./ui";
import { SwanMark } from "@/components/swan";

/** Answers come from the approved Q&A Index on the server. */
const provider: AssistantProvider = knowledgeAssistant;

export function AssistantView() {
  const { locale, t } = usePlanner();
  const a = t.app.assistant;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, busy]);

  const ask = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    setMessages((m) => [...m, { role: "user", text: q, lang: replyLanguage(q, locale) }]);
    setDraft("");
    setBusy(true);
    try {
      const reply = await provider.reply(q, locale);
      setMessages((m) => [...m, reply]);
    } catch (error) {
      const text = error instanceof Error && error.message === "rate_limited" ? a.rateLimited : a.error;
      setMessages((m) => [...m, { role: "assistant", text, lang: locale }]);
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
      <p className="mt-6 mb-8 flex flex-wrap items-center gap-3 text-[14px] text-muted">
        <span className="rounded-full border border-taupe px-3 py-1 text-[12px] tracking-wide text-brown">{a.badge}</span>
        {a.demoNote}
      </p>

      <div className="flex flex-1 flex-col overflow-hidden rounded-card border border-line bg-paper">
        {/* Chat header: the swan is the assistant's face */}
        <div className="flex items-center gap-3 border-b border-line bg-[linear-gradient(90deg,#f8ece6,var(--color-paper))] px-5 py-3.5 sm:px-8">
          <SwanMark size={40} />
          <p className="font-serif text-[19px] leading-tight">{a.name}</p>
        </div>
        <div className="flex-1 space-y-5 p-5 sm:p-8" aria-live="polite">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center py-4 text-center sm:py-8">
              <SwanMark size={112} className="swan-float shadow-paper" />
              <p className="mt-5 font-serif text-[26px] leading-tight">{a.name}</p>
              <p lang={locale === "zh" ? "zh-Hans" : locale} className="mt-3 max-w-lg text-[15px] leading-relaxed whitespace-pre-line text-muted">
                {a.intro}
              </p>
            </div>
          ) : (
            <Bubble who={a.name} lang={locale}>
              {a.intro}
            </Bubble>
          )}
          {messages.map((m, i) => (
            <Bubble key={i} who={m.role === "user" ? a.you : a.name} mine={m.role === "user"} lang={m.lang} enquiry={m.enquiry ? { label: m.enquiry, href: href(locale, "/assessment") } : undefined}>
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

function Bubble({ who, mine, lang, enquiry, children }: { who: string; mine?: boolean; lang: string; enquiry?: { label: string; href: string }; children: string }) {
  return (
    <div className={clsx("flex flex-col", mine ? "items-end" : "items-start")}>
      <span className="mb-1.5 flex items-center gap-2 text-[12px] text-muted">
        {!mine && <SwanMark size={26} />}
        {who}
      </span>
      <p
        lang={lang === "zh" ? "zh-Hans" : lang}
        className={clsx(
          "max-w-[min(36rem,88%)] rounded-[1.1rem] px-5 py-3.5 text-[15px] leading-relaxed whitespace-pre-line",
          mine ? "rounded-br-sm bg-brown text-ivory" : "rounded-bl-sm bg-beige text-brown",
        )}
      >
        {children}
      </p>
      {enquiry && (
        <Link href={enquiry.href} className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-full border border-brown/40 bg-paper px-4 text-[14px] text-brown transition-colors hover:bg-brown hover:text-ivory">
          {enquiry.label}
          <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
