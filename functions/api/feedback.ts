// POST /api/feedback  → stores one message from the homepage feedback form.
//
// Needs a D1 binding named FEEDBACK_DB (see README, "Feedback form").

import { parseFeedback } from "../../src/feedback/schema.ts";

interface Env {
  FEEDBACK_DB?: D1Database;
}

// Room for the longest allowed message in Persian script or emoji, plus JSON escaping.
const MAX_BODY_BYTES = 16 * 1024;

const json = (body: unknown, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Reads the body as text, or returns null as soon as it exceeds the limit. */
async function readLimited(request: Request, limit: number): Promise<string | null> {
  if (Number(request.headers.get("Content-Length")) > limit) return null;
  if (!request.body) return "";

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

export const onRequestPost: PagesFunction<Env> = async ({ env, request }) => {
  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    return json({ error: "forbidden" }, 403);
  }

  const text = await readLimited(request, MAX_BODY_BYTES);
  if (text === null) return json({ error: "invalid", field: "body" }, 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: "invalid", field: "body" }, 400);
  }

  const parsed = parseFeedback(body);
  if (parsed.ok === false) return json({ error: "invalid", field: parsed.field }, 400);

  // Hidden field that people never see. Refuse instead of pretending to save, so
  // a browser that autofills it can't make someone's message vanish silently.
  if ((body as Record<string, unknown>).website) return json({ error: "rejected" }, 400);

  if (!env.FEEDBACK_DB) {
    console.error("feedback not saved: FEEDBACK_DB is not bound");
    return json({ error: "unavailable" }, 503);
  }

  const { rating, message, referral } = parsed.feedback;
  try {
    await env.FEEDBACK_DB.prepare(
      "insert into site_feedback (received_at, rating, message, referral) values (?, ?, ?, ?)",
    )
      .bind(new Date().toISOString(), rating, message, referral)
      .run();
  } catch (error) {
    console.error("feedback write failed", error);
    return json({ error: "unavailable" }, 503);
  }
  return json({ ok: true }, 201);
};
