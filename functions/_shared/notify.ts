// Emails Sahar through the site-helper worker (workers/site-helper), because
// Cloudflare Pages can't send email itself.

import type { GuardEnv } from "./guard.ts";

export interface Notice {
  subject: string;
  text: string;
  /** Where the answer goes when Sahar replies to the email. */
  replyTo: string;
}

const TIMEOUT_MS = 10_000;
/** After this many requests in a day, the rest are only saved, so nobody can flood the inbox. */
const NOTICES_A_DAY = 20;

/** Call this once the request is in its table. A failure is only logged. */
export async function tellSahar(
  db: D1Database,
  env: GuardEnv,
  table: "guest_requests" | "partner_requests",
  notice: Notice,
) {
  if (!env.GUARD) return;
  try {
    const row = await db
      .prepare(`select count(*) as today from ${table} where received_on = ?`)
      .bind(new Date().toISOString().slice(0, 10))
      .first<{ today: number }>();
    if (!row || row.today > NOTICES_A_DAY) return;

    const response = await env.GUARD.fetch("https://guard/notify", {
      method: "POST",
      body: JSON.stringify(notice),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`site-helper answered ${response.status}`);
  } catch (error) {
    console.error("notice not sent", error);
  }
}
