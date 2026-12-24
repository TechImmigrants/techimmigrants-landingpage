import type { Signup } from "./schema.ts";

const TIMEOUT_MS = 15_000;

/** Resolves only when the server confirms the signup was stored. Tells whether a confirmation email follows. */
export async function sendSignup(body: Signup & { consent: boolean; website: string }) {
  const response = await fetch("/api/join", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    // Missing in Safari before 16, where the request simply has no time limit.
    signal: AbortSignal.timeout?.(TIMEOUT_MS),
  });
  // Static hosting can answer unknown paths with a page and status 200, so only 201 counts.
  if (response.status !== 201) throw new Error(`signup not saved (${response.status})`);
  const { confirm } = (await response.json()) as { confirm?: boolean };
  return confirm === true;
}
