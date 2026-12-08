/**
 * Turns what people type into a WhatsApp number in international form, digits only
 * ("012-345 6789" -> "60123456789"). Numbers without a country code are read as Malaysian.
 * Returns null when it can't be a phone number.
 */
export function normalisePhone(input: string): string | null {
  const raw = input.trim();
  if (!raw || /[^\d\s+()\-.]/.test(raw)) return null;
  let digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) {
    // already international
  } else if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0")) {
    digits = `60${digits.slice(1)}`;
  } else if (digits.startsWith("1") && digits.length >= 9 && digits.length <= 10) {
    digits = `60${digits}`;
  }
  if (digits.length < 8 || digits.length > 15 || digits.startsWith("0")) return null;
  // Malaysian numbers: 60 followed by 8-10 digits.
  if (digits.startsWith("60") && (digits.length < 10 || digits.length > 12)) return null;
  return digits;
}

/** "60123456789" -> "+60 12-345 6789" for Malaysian mobiles, "+<digits>" otherwise. */
export function formatPhone(e164: string): string {
  const m = /^60(1\d)(\d{3,4})(\d{4})$/.exec(e164);
  if (m) return `+60 ${m[1]}-${m[2]} ${m[3]}`;
  return `+${e164}`;
}
