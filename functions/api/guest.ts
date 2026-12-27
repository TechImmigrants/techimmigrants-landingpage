// POST /api/guest  → stores one request to be a guest on a live.
//
// Uses the D1 binding SURVEY_DB (see README, "Guest requests"), and
// emails Sahar about each new request through the GUARD binding.

import { guestNotice } from "../../src/guest/notice.ts";
import { parseGuestRequest } from "../../src/guest/schema.ts";
import { overLimit, type GuardEnv } from "../_shared/guard.ts";
import { tellSahar } from "../_shared/notify.ts";
import { readLimited } from "../_shared/readLimited.ts";
import { visitor } from "../_shared/visitor.ts";

interface Env extends GuardEnv {
  SURVEY_DB?: D1Database;
}

// Room for the longest answers in Persian, which takes two bytes a letter.
const MAX_BODY_BYTES = 8 * 1024;

const json = (body: unknown, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export const onRequestPost: PagesFunction<Env> = async ({ env, request, waitUntil }) => {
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

  const parsed = parseGuestRequest(body);
  if (parsed.ok === false) return json({ error: "invalid", field: parsed.field }, 400);

  // Hidden field that people never see. Refuse instead of pretending to save, so
  // a browser that autofills it can't make someone's request vanish silently.
  if ((body as Record<string, unknown>).website) return json({ error: "rejected" }, 400);

  if (!env.SURVEY_DB) {
    console.error("guest request not saved: SURVEY_DB is not bound");
    return json({ error: "unavailable" }, 503);
  }

  // Counted apart from sign-ups, so neither form uses up the other's limit.
  if (await overLimit(env, "request", `guest ${visitor(request)}`)) return json({ error: "busy" }, 429);

  const { name, email, role, topic, country, link, locale } = parsed.request;
  const db = env.SURVEY_DB;
  const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);
  try {
    // When our answer gets lost, people send the same request again. Keep one row and
    // say it is saved. Yesterday counts too, for a retry just after midnight.
    const { meta } = await db.prepare(
      `insert into guest_requests (received_on, name, email, role, topic, country, link, locale)
       select ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8
       where not exists (
         select 1 from guest_requests
         where received_on >= ?9 and email = ?3 and name = ?2 and role = ?4 and topic = ?5
           and country is ?6 and link is ?7
       )`,
    )
      .bind(day(0), name, email, role, topic, country, link, locale, day(1))
      .run();
    if (meta.changes) {
      const notice = guestNotice(parsed.request);
      waitUntil(tellSahar(db, env, "guest_requests", meta.last_row_id, notice));
    }
  } catch (error) {
    console.error("guest request write failed", error);
    return json({ error: "unavailable" }, 503);
  }
  return json({ ok: true }, 201);
};
