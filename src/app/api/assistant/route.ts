import { NextResponse, type NextRequest } from "next/server";
import { respond } from "@/lib/assistant/kb/respond";
import { getKnowledgeStore } from "@/lib/assistant/kb/store";
import { replyLangs, type ReplyLang } from "@/lib/assistant/kb/types";
import { clientKey, rateLimiter } from "@/lib/server/rate-limit";

const allow = rateLimiter(40, 5 * 60 * 1000);

/** One customer question in, one reply out: an approved answer or the hand-off to the team. */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return NextResponse.json({ code: "forbidden" }, { status: 403 });
  if (!allow(clientKey(request.headers))) return NextResponse.json({ code: "rate_limited" }, { status: 429 });
  let body: { message?: unknown; lang?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ code: "invalid" }, { status: 400 });
  }
  const message = typeof body.message === "string" ? body.message.slice(0, 500) : "";
  const lang: ReplyLang = replyLangs.includes(body.lang as ReplyLang) ? (body.lang as ReplyLang) : "en";
  try {
    const kb = await getKnowledgeStore().load();
    const r = respond(kb, message, lang);
    return NextResponse.json({ text: r.text, lang: r.lang, kind: r.kind, enquiry: r.enquiry });
  } catch (error) {
    console.error("[assistant] knowledge base unavailable", error instanceof Error ? error.message : error);
    return NextResponse.json({ code: "error" }, { status: 503 });
  }
}
