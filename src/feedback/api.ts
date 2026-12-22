import type { Feedback } from "./schema.ts";

const TIMEOUT_MS = 15_000;

/** Resolves only when the server confirms the message was stored. */
export async function sendFeedback(body: Feedback & { website: string }) {
  const response = await fetch("/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    // Missing in Safari before 16, where the request simply has no time limit.
    signal: AbortSignal.timeout?.(TIMEOUT_MS),
  });
  // Static hosting can answer unknown paths with a page and status 200, so only 201 counts.
  if (response.status !== 201) throw new Error(`feedback not saved (${response.status})`);
}
