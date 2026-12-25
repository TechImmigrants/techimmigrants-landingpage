// POST /api/newsletter-sync  → sends signups that are still waiting to Kit.
//
// Called every five minutes by workers/site-helper. It takes no input and tells
// nothing about the list, so it needs no password.

import { overLimit, type GuardEnv } from "../_shared/guard.ts";
import { kitReady, sendWaiting, type KitEnv } from "../_shared/kit.ts";

interface Env extends KitEnv, GuardEnv {
  SURVEY_DB?: D1Database;
}

/** Up to three calls each: half of what Kit takes in a minute, so new signups still get through. */
const PER_RUN = 20;

const reply = (status: number) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export const onRequestPost: PagesFunction<Env> = async ({ env }) => {
  if (!env.SURVEY_DB || !kitReady(env)) return reply(503);
  if (await overLimit(env, "sync", "all")) return reply(429);
  try {
    await sendWaiting(env.SURVEY_DB, env, PER_RUN);
  } catch (error) {
    console.error("newsletter sync failed", error);
    return reply(503);
  }
  return reply(204);
};
