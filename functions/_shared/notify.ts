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

/** What this is about is already saved, so a failure is only logged. */
export async function notify(env: GuardEnv, notice: Notice) {
  if (!env.GUARD) return;
  try {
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
