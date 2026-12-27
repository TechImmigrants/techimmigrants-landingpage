// POST /api/join  → stores one signup for the newsletter, events and opportunities.
//
// Uses the D1 binding SURVEY_DB (see README, "Sign-up page"). Once KIT_API_KEY and
// KIT_FORM_ID are set, signups also go to Kit (see README, "Newsletter"). Once both
// Turnstile keys are set, it also checks that a person signs up (see README, "Sign-up page").

import { CONSENT_VERSION, parseSignup } from "../../src/join/schema.ts";
import { kitReady, syncToKit, type KitEnv } from "../_shared/kit.ts";
import { overLimit, type GuardEnv } from "../_shared/guard.ts";
import { isPerson, turnstileOn, type TurnstileEnv } from "../_shared/turnstile.ts";
import { readLimited } from "../_shared/readLimited.ts";
import { visitor } from "../_shared/visitor.ts";

interface Env extends KitEnv, GuardEnv, TurnstileEnv {
  SURVEY_DB?: D1Database;
}

const MAX_BODY_BYTES = 4096;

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

  const parsed = parseSignup(body);
  if (parsed.ok === false) return json({ error: "invalid", field: parsed.field }, 400);

  // Hidden field that people never see. Refuse instead of pretending to save, so
  // a browser that autofills it can't make someone's signup vanish silently.
  if ((body as Record<string, unknown>).website) return json({ error: "rejected" }, 400);

  if (!env.SURVEY_DB) {
    console.error("signup not saved: SURVEY_DB is not bound");
    return json({ error: "unavailable" }, 503);
  }

  // The form asks Turnstile for a token only when it gets this answer. It comes before
  // the limit, so that signing up counts once.
  const token = (body as Record<string, unknown>).token;
  const checkFirst = () => json({ error: "check", siteKey: env.TURNSTILE_SITE_KEY }, 403);
  if (turnstileOn(env) && typeof token !== "string") return checkFirst();

  if (await overLimit(env, "join", visitor(request))) return json({ error: "busy" }, 429);

  if (turnstileOn(env) && !(await isPerson(env, token as string))) return checkFirst();

  const { email, country, locale } = parsed.signup;
  try {
    // An address that is already stored is left alone and gets the same reply, so
    // nobody can overwrite someone else's details or find out who is on the list.
    await env.SURVEY_DB.prepare(
      `insert into newsletter_signups (email, country, locale, consented_on, consent_version)
       values (?, ?, ?, ?, ?) on conflict (email) do nothing`,
    )
      .bind(email, country, locale, new Date().toISOString().slice(0, 10), CONSENT_VERSION)
      .run();
  } catch (error) {
    console.error("signup write failed", error);
    return json({ error: "unavailable" }, 503);
  }
  if (kitReady(env)) waitUntil(syncToKit(env.SURVEY_DB, env, email));
  return json({ ok: true }, 201);
};
