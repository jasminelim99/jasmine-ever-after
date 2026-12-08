import type { Locale } from "@/i18n/config";
import { formatMoney } from "@/lib/format";
import { detectLanguage } from "./language";
import type { AssistantProvider, ChatMessage, PlanContext } from "./types";

type Entry = {
  id: string;
  keys: { en: string[]; zh: string[] };
  answer: (lang: Locale, ctx: PlanContext) => string;
};

const money = (n: number, lang: Locale, cur: string) => formatMoney(Math.round(n / 100) * 100, lang, cur);

/** A small built-in planning guide. General guidance only; it never names vendors or prices from the market. */
const guide: Entry[] = [
  {
    id: "greeting",
    keys: { en: ["hello", "hi", "hey", "good morning"], zh: ["你好", "您好", "嗨"] },
    answer: (l) =>
      l === "zh"
        ? "您好！我可以帮您处理筹备时间、预算分配、宾客与桌数、请柬，以及婚礼习俗等问题。想从哪里开始？"
        : "Hello! I can help with timelines, budget splits, guests and tables, invitations and wedding traditions. Where would you like to start?",
  },
  {
    id: "invitations",
    keys: { en: ["invitation", "invite", "invites", "stationery", "card"], zh: ["请柬", "喜帖", "请帖", "邀请"] },
    answer: (l) =>
      l === "zh"
        ? "多数新人会在婚礼前六至八周寄出请柬，并在四至六个月前发出婚期预告卡。建议请宾客在婚礼前三至四周回复，方便确定桌数与餐饮人数。"
        : "Most couples send invitations six to eight weeks before the wedding, with save-the-dates four to six months ahead. Ask guests to reply three to four weeks before the day, so you can confirm tables and catering numbers.",
  },
  {
    id: "saveTheDate",
    keys: { en: ["save the date", "save-the-date"], zh: ["预告卡", "婚期预告"] },
    answer: (l) =>
      l === "zh"
        ? "婚期预告卡通常在婚礼前四至六个月发出；若有许多外地或海外宾客，可提早到八至十二个月。"
        : "Save-the-dates usually go out four to six months ahead. If many guests travel from abroad or interstate, send them eight to twelve months ahead.",
  },
  {
    id: "budget",
    keys: { en: ["budget", "split", "allocate", "cost", "spend", "money"], zh: ["预算", "分配", "花费", "费用", "开支"] },
    answer: (l, c) => {
      const t = c.totalBudget;
      const parts: [string, string, number][] = [
        ["场地与餐饮", "Venue and catering", 0.45],
        ["摄影与摄像", "Photography and video", 0.12],
        ["礼服与化妆", "Attire and beauty", 0.1],
        ["花艺与布置", "Flowers and décor", 0.1],
        ["其他（请柬、婚戒、交通等）", "Everything else (stationery, rings, transport)", 0.13],
        ["预留应急", "A buffer for surprises", 0.1],
      ];
      const lines = parts.map(([zh, en, share]) => {
        const amount = t ? `：${money(t * share, l, c.currency)}` : "";
        const amountEn = t ? `: ${money(t * share, l, c.currency)}` : "";
        return l === "zh" ? `· ${zh} 约 ${share * 100}%${amount}` : `· ${en}, about ${share * 100}%${amountEn}`;
      });
      const head =
        l === "zh"
          ? t
            ? `以您 ${money(t, l, c.currency)} 的总预算为例，一个常见的起点是：`
            : "一个常见的预算分配起点是："
          : t
            ? `With your total of ${money(t, l, c.currency)}, a common starting point is:`
            : "A common starting point for splitting a wedding budget is:";
      const tail =
        l === "zh" ? "这只是参考，请依你们最重视的部分调整。" : "Treat this as a guide and adjust it to what matters most to you both.";
      return [head, ...lines, tail].join("\n");
    },
  },
  {
    id: "tables",
    keys: { en: ["table", "tables", "seating", "seat"], zh: ["桌", "桌数", "座位", "入座"] },
    answer: (l, c) => {
      const n = c.attending;
      if (n > 0) {
        const tables = Math.ceil(n / 10);
        return l === "zh"
          ? `目前有 ${n} 位宾客确认出席。以每桌十人计算，大约需要 ${tables} 桌；建议多预留一桌，以备临时变动。`
          : `You have ${n} guests attending. At ten per table that's about ${tables} ${tables === 1 ? "table" : "tables"}; keep one spare for last-minute changes.`;
      }
      return l === "zh"
        ? "马来西亚的婚宴通常是每桌十人。先在宾客名单中标记出席的宾客，我就能帮您估算桌数。"
        : "Banquet tables in Malaysia usually seat ten. Mark who is attending in your guest list and I can estimate how many tables you need.";
    },
  },
  {
    id: "recommend",
    keys: { en: ["recommend", "suggest a", "which vendor", "best florist", "best photographer", "who should we book"], zh: ["推荐", "介绍", "哪家", "哪位"] },
    answer: (l) =>
      l === "zh"
        ? "我目前还不能推荐具体的供应商。不过我可以帮您准备洽谈时要问的问题，并在「供应商」中比较各家的报价与付款进度。"
        : "I can't recommend specific vendors yet. I can help you prepare questions to ask, and you can compare quotes and payments side by side in Vendors.",
  },
  {
    id: "start",
    keys: { en: ["start", "begin", "first", "where do", "timeline", "plan"], zh: ["开始", "第一步", "先做", "时间线", "时间表", "筹备"] },
    answer: (l, c) => {
      const when =
        c.daysToGo !== null
          ? l === "zh"
            ? `距离婚礼还有 ${c.daysToGo} 天。`
            : `You have ${c.daysToGo} days to go. `
          : "";
      return l === "zh"
        ? `${when}建议的顺序是：先确定总预算与宾客人数，再预订场地（它决定日期与人数），接着是摄影、摄像与化妆等热门供应商。您的「清单」已按婚期排好建议时间。`
        : `${when}A good order is: agree on your budget and guest count, book the venue (it fixes your date and numbers), then secure the popular vendors such as photography, video and makeup. Your Checklist already has suggested dates from your wedding day.`;
    },
  },
  {
    id: "photographer",
    keys: { en: ["photographer", "photography", "photos", "videographer"], zh: ["摄影", "摄像", "拍照", "照片"] },
    answer: (l) =>
      l === "zh"
        ? "与摄影师洽谈时可以问：可以看完整的婚礼相册吗？套餐包含几小时、几位摄影师？多久交付照片，交付几张？订金与尾款如何安排？若当天生病有替补吗？"
        : "Good questions for a photographer: may we see a full wedding gallery? How many hours and photographers are included? How many photos, and when are they delivered? What are the deposit and balance terms? Who covers if you're unwell on the day?",
  },
  {
    id: "attire",
    keys: { en: ["dress", "gown", "attire", "suit", "fitting"], zh: ["婚纱", "礼服", "西装", "试穿"] },
    answer: (l) =>
      l === "zh"
        ? "定制婚纱通常需要六至九个月；租借或现成礼服可以晚一些。预留最后一次试穿在婚礼前约一个月，并记得一并准备鞋子与配饰。"
        : "Made-to-order gowns usually need six to nine months; rentals and ready-made pieces can come later. Plan the final fitting about a month before, and bring the shoes and accessories you'll wear.",
  },
  {
    id: "tea",
    keys: { en: ["tea ceremony", "tradition", "traditions", "custom"], zh: ["敬茶", "奉茶", "习俗", "传统", "过大礼"] },
    answer: (l) =>
      l === "zh"
        ? "华人婚礼的敬茶仪式中，新人会依辈分向父母与长辈奉茶，长辈通常回赠红包或首饰，代表祝福与接纳。各家做法不同，最好事先与双方父母确认顺序与时间。"
        : "In a Chinese tea ceremony, the couple serves tea to parents and elders in order of seniority, and elders often give red packets or jewellery as a blessing. Every family does it a little differently, so agree the order and timing with both sets of parents beforehand.",
  },
  {
    id: "weather",
    keys: { en: ["rain", "weather", "outdoor", "backup"], zh: ["下雨", "天气", "户外", "备案"] },
    answer: (l) =>
      l === "zh"
        ? "户外婚礼一定要有雨天备案：确认场地有可用的室内空间或帐篷，并问清最晚何时需要决定。马来西亚午后常有雷阵雨，仪式安排在上午或傍晚会更稳妥。"
        : "For an outdoor wedding, always have a wet-weather plan: confirm an indoor space or marquee, and when you must decide by. Afternoon thunderstorms are common in Malaysia, so a morning or early-evening ceremony is often safer.",
  },
  {
    id: "dietary",
    keys: { en: ["dietary", "halal", "vegetarian", "vegan", "allergy", "food", "menu"], zh: ["饮食", "清真", "素食", "过敏", "菜单"] },
    answer: (l) =>
      l === "zh"
        ? "在「宾客」中记录每位宾客的饮食需求，就能得出素食、清真等人数，再交给宴席或餐饮供应商。若有穆斯林宾客，请确认餐饮商具备清真认证。"
        : "Record each guest's dietary needs in Guests to get your vegetarian, halal and allergy counts, then share them with your caterer. If you have Muslim guests, check that the caterer is halal-certified.",
  },
  {
    id: "guests",
    keys: { en: ["guest list", "how many guests", "cut", "guests"], zh: ["宾客名单", "多少宾客", "请多少人", "删减"] },
    answer: (l) =>
      l === "zh"
        ? "先列出一份完整名单，再分成「一定要请」与「可以再考虑」两组。场地容量与预算会决定最终人数；一般约有一至两成受邀宾客无法出席。"
        : "Start with everyone, then split the list into must-invite and maybe. Your venue's capacity and budget set the final number; typically ten to twenty percent of invited guests can't attend.",
  },
];

function score(entry: Entry, text: string): number {
  const t = text.toLowerCase();
  return [...entry.keys.en, ...entry.keys.zh].reduce((s, k) => (t.includes(k) ? s + k.length : s), 0);
}

export function answerFor(question: string, uiLocale: Locale, context: PlanContext): ChatMessage {
  const lang = detectLanguage(question, uiLocale);
  let best: Entry | null = null;
  let bestScore = 0;
  for (const e of guide) {
    const s = score(e, question);
    if (s > bestScore) {
      best = e;
      bestScore = s;
    }
  }
  const text = best
    ? best.answer(lang, context)
    : lang === "zh"
      ? "我目前处于演示模式，只有一份小型的内置指南，暂时无法回答这个问题。您可以问我请柬、预算、桌数、时间安排、供应商或婚礼习俗。"
      : "I'm in demo mode with a small built-in guide, so I can't answer that one yet. Try asking about invitations, budget, tables, timeline, vendors or traditions.";
  return { role: "assistant", text, lang };
}

export const demoAssistant: AssistantProvider = {
  mode: "demo",
  async reply(history, context, uiLocale) {
    const last = [...history].reverse().find((m) => m.role === "user");
    await new Promise((r) => setTimeout(r, 650));
    return answerFor(last?.text ?? "", uiLocale, context);
  },
};
