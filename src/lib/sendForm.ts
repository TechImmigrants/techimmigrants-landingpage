const TIMEOUT_MS = 15_000;

/** "failed": the server didn't save it. "unanswered": no answer came, so it may have been saved. */
export type SendFailure = "failed" | "unanswered";

/** The server answered, but didn't store the form. */
export class NotSaved extends Error {
  /** The JSON it answered with, if any. */
  answer: unknown;

  constructor(message: string, answer: unknown) {
    super(message);
    this.answer = answer;
  }
}

/** Resolves only when the server confirms that it stored the form. */
export async function sendForm(address: string, body: unknown) {
  const response = await fetch(address, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    // Missing in Safari before 16, where the request simply has no time limit.
    signal: AbortSignal.timeout?.(TIMEOUT_MS),
  });
  // Static hosting can answer unknown paths with a page and status 200, so only 201 counts.
  if (response.status !== 201) {
    const answer = await response.json().catch(() => null);
    throw new NotSaved(`${address}: not saved (${response.status})`, answer);
  }
}

/** The browser throws its own kinds of error when no answer comes. */
export const sendFailure = (error: unknown): SendFailure =>
  error instanceof DOMException || error instanceof TypeError ? "unanswered" : "failed";
