import { buildIndex, findAnswer, replyLanguage, type Index } from "./match";
import { approved, type KnowledgeBase, type ReplyLang } from "./types";

/** The assistant's own words around approved answers. Never facts about services, prices or policies. */
export const phrases: Record<ReplyLang, { greeting: string; thanks: string; fallback: string; enquiry: string; empty: string }> = {
  en: {
    greeting: "Hello! How can I help with your wedding planning today?",
    thanks: "You're most welcome! Let me know if there's anything else I can help with.",
    fallback: "Thank you for your question. I don't have confirmed information on that yet — our wedding planning team will be happy to assist and confirm the details with you.",
    enquiry: "Fill in the Wedding Planning Enquiry Form",
    empty: "Please type your question and I'll do my best to help.",
  },
  zh: {
    greeting: "您好！今天有什么婚礼筹备的问题可以帮您？",
    thanks: "不客气！如果还有其他问题，随时告诉我。",
    fallback: "谢谢您的提问。关于这一点我暂时没有确认的资料——我们的婚礼策划团队会很乐意协助并与您确认细节。",
    enquiry: "填写婚礼策划咨询表",
    empty: "请输入您的问题，我会尽力帮您。",
  },
  ms: {
    greeting: "Hai! Bagaimana saya boleh membantu perancangan perkahwinan anda hari ini?",
    thanks: "Sama-sama! Beritahu saya jika ada apa-apa lagi yang boleh saya bantu.",
    fallback: "Terima kasih atas soalan anda. Saya belum mempunyai maklumat yang disahkan tentang perkara itu — pasukan perancang perkahwinan kami sedia membantu dan mengesahkan butirannya dengan anda.",
    enquiry: "Isi Borang Pertanyaan Perancangan Perkahwinan",
    empty: "Sila taip soalan anda dan saya akan cuba membantu.",
  },
};

export type Reply = {
  text: string;
  lang: ReplyLang;
  kind: "answer" | "fallback" | "greeting" | "thanks" | "empty";
  /** The approved entry the answer came from. */
  entryId?: string;
  /** Show the enquiry-form link, labelled in the reply language. */
  enquiry?: string;
};

const GREETING = /^(hi+|hello+|hey+|helo|hai|good (morning|afternoon|evening)|selamat (pagi|petang|malam|tengahari)|你好|您好|嗨|哈喽)[\s!.,~。！]*$/i;
const THANKS = /^(thanks?( you)?( so much)?|thank u|ty|terima kasih( banyak)?|谢谢(你|您)?|多谢|感谢)[\s!.,~。！]*$/i;

const cache = new WeakMap<KnowledgeBase, Index>();
function indexFor(kb: KnowledgeBase): Index {
  let i = cache.get(kb);
  if (!i) cache.set(kb, (i = buildIndex(approved(kb))));
  return i;
}

/** Answers one customer message from the approved knowledge base only. */
export function respond(kb: KnowledgeBase, message: string, uiLang: ReplyLang): Reply {
  const text = message.trim().slice(0, 500);
  const lang = replyLanguage(text, uiLang);
  const p = phrases[lang];
  if (!text) return { text: p.empty, lang, kind: "empty" };
  if (GREETING.test(text)) return { text: p.greeting, lang, kind: "greeting" };
  if (THANKS.test(text)) return { text: p.thanks, lang, kind: "thanks" };

  const match = findAnswer(indexFor(kb), text);
  if (!match) return { text: p.fallback, lang, kind: "fallback", enquiry: p.enquiry };
  const e = match.entry;
  // A Malay answer is optional; without one, answer in English rather than translate on the fly.
  const answerLang: ReplyLang = e.answer[lang]?.trim() ? lang : "en";
  return { text: e.answer[answerLang], lang: answerLang, kind: "answer", entryId: e.id, enquiry: e.showEnquiry ? phrases[answerLang].enquiry : undefined };
}
