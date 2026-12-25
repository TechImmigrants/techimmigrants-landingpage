// POST /api/partner  → stores one request to work with us.
//
// Uses the D1 binding SURVEY_DB (see README, "Partners"), and emails Sahar
// about each new request through the GUARD binding.

import { partnerNotice } from "../../src/partners/notice.ts";
import { parsePartnerRequest, type PartnerRequest } from "../../src/partners/schema.ts";
import { overLimit, type GuardEnv } from "../_shared/guard.ts";
import { notify } from "../_shared/notify.ts";
import { readLimited } from "../_shared/readLimited.ts";
import { visitor } from "../_shared/visitor.ts";

interface Env extends GuardEnv {
  SURVEY_DB?: D1Database;
}

// Room for the longest answers in Persian, which takes two bytes a letter.
const MAX_BODY_BYTES = 8 * 1024;

/** After this many in a day, new requests are only saved, so nobody can flood the inbox. */
const NOTICES_A_DAY = 20;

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

  const parsed = parsePartnerRequest(body);
  if (parsed.ok === false) return json({ error: "invalid", field: parsed.field }, 400);

  // Hidden field that people never see. Refuse instead of pretending to save, so
  // a browser that autofills it can't make someone's request vanish silently.
  if ((body as Record<string, unknown>).website) return json({ error: "rejected" }, 400);

  if (!env.SURVEY_DB) {
    console.error("partner request not saved: SURVEY_DB is not bound");
    return json({ error: "unavailable" }, 503);
  }

  // Counted apart from sign-ups, so no form uses up another's limit.
  if (await overLimit(env, "join", `partner ${visitor(request)}`)) return json({ error: "busy" }, 429);

  const { kinds, company, name, email, link, message, locale } = parsed.request;
  const db = env.SURVEY_DB;
  const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);
  try {
    // When our answer gets lost, people send the same request again. Keep one row and
    // say it is saved. Yesterday counts too, for a retry just after midnight.
    const { meta } = await db.prepare(
      `insert into partner_requests (received_on, kinds, company, name, email, link, message, locale)
       select ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8
       where not exists (
         select 1 from partner_requests
         where received_on >= ?9 and kinds = ?2 and company = ?3 and name = ?4 and email = ?5
           and link is ?6 and message is ?7
       )`,
    )
      .bind(day(0), kinds.join(","), company, name, email, link, message, locale, day(1))
      .run();
    if (meta.changes) waitUntil(tellSahar(db, env, parsed.request, day(0)));
  } catch (error) {
    console.error("partner request write failed", error);
    return json({ error: "unavailable" }, 503);
  }
  return json({ ok: true }, 201);
};

async function tellSahar(db: D1Database, env: Env, request: PartnerRequest, today: string) {
  try {
    const row = await db
      .prepare("select count(*) as today from partner_requests where received_on = ?")
      .bind(today)
      .first<{ today: number }>();
    if (row && row.today <= NOTICES_A_DAY) await notify(env, partnerNotice(request));
  } catch (error) {
    console.error("notice not sent", error);
  }
}
