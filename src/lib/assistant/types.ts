import type { ReplyLang } from "./kb/types";

export type ChatMessage = {
  role: "user" | "assistant";
  text: string;
  lang: ReplyLang;
  /** Label for the link to the Wedding Planning Enquiry Form, when the answer calls for it. */
  enquiry?: string;
};

/**
 * Every assistant answers through this one interface, so the chat screens never change.
 * Today: answers retrieved from the approved Q&A Index on the server (/api/assistant).
 * Later, an AI Flow model can phrase replies — still only from the retrieved approved entries.
 */
export interface AssistantProvider {
  reply(message: string, uiLang: ReplyLang): Promise<ChatMessage>;
}

/** Calls the website's own server; the knowledge base itself never ships to the browser. */
export const knowledgeAssistant: AssistantProvider = {
  async reply(message, uiLang) {
    const res = await fetch("/api/assistant", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message, lang: uiLang }),
    });
    if (!res.ok) throw new Error(res.status === 429 ? "rate_limited" : "failed");
    const r = (await res.json()) as { text: string; lang: ReplyLang; enquiry?: string };
    return { role: "assistant", text: r.text, lang: r.lang, enquiry: r.enquiry };
  },
};
