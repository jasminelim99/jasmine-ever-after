import { NextResponse, type NextRequest } from "next/server";
import { draftFromUnknown, todayISO, toEnquiryInput, validateDraft } from "@/lib/enquiry/schema";
import { getStore } from "@/lib/enquiry/store";
import { clientKey, rateLimiter } from "@/lib/server/rate-limit";

const allow = rateLimiter(5, 10 * 60 * 1000);

/** Saves a wedding assessment. Answers honestly when there is nowhere to save it. */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) {
    return NextResponse.json({ code: "forbidden" }, { status: 403 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > 20_000) {
    return NextResponse.json({ code: "invalid" }, { status: 413 });
  }
  if (!allow(clientKey(request.headers))) {
    return NextResponse.json({ code: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ code: "invalid" }, { status: 400 });
  }
  const draft = draftFromUnknown(body);
  const locale = (body as { locale?: unknown })?.locale === "zh" ? "zh" : "en";
  if (!draft || draft.website) return NextResponse.json({ code: "invalid" }, { status: 400 });

  // A day's grace either side of UTC so a couple in Malaysia picking "today" isn't refused.
  const yesterday = todayISO(new Date(Date.now() - 36 * 60 * 60 * 1000));
  const errors = validateDraft(draft, yesterday);
  if (Object.keys(errors).length) return NextResponse.json({ code: "invalid", errors }, { status: 422 });

  const store = getStore();
  if (!store) return NextResponse.json({ code: "not_configured" }, { status: 503 });

  try {
    const { reference } = await store.create(toEnquiryInput(draft, locale, yesterday));
    return NextResponse.json({ code: "saved", reference }, { status: 201 });
  } catch (error) {
    console.error("[enquiries] could not save", error instanceof Error ? error.message : error);
    return NextResponse.json({ code: "error" }, { status: 500 });
  }
}
