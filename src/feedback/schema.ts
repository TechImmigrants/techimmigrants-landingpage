// Shared by the form, the API function and the tests. Referral ids are stored in
// the database, so rename labels freely but never reuse or repurpose an id.

export const referralIds = ["youtube", "telegram", "twitter", "friend", "linkedin", "other"] as const;
export type ReferralId = (typeof referralIds)[number];

export const MAX_MESSAGE = 2000;

export interface Feedback {
  rating: number | null;
  message: string;
  referral: ReferralId | null;
}

export type ParseResult =
  | { ok: true; feedback: Feedback }
  | { ok: false; field: "body" | "rating" | "message" | "referral" };

export function parseFeedback(input: unknown): ParseResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, field: "body" };
  }
  const body = input as Record<string, unknown>;

  const rating = body.rating ?? null;
  if (
    rating !== null &&
    (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5)
  ) {
    return { ok: false, field: "rating" };
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > MAX_MESSAGE) return { ok: false, field: "message" };

  const referral = body.referral ?? null;
  if (referral !== null && !(referralIds as readonly unknown[]).includes(referral)) {
    return { ok: false, field: "referral" };
  }

  return {
    ok: true,
    feedback: { rating: rating as number | null, message, referral: referral as ReferralId | null },
  };
}
