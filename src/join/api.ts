import { NotSaved, sendForm } from "../lib/sendForm.ts";
import type { Signup } from "./schema.ts";

/** What the server answers when it first wants to know that a person is signing up. */
const siteKeyIn = (answer: unknown) => {
  const { error, siteKey } = (answer ?? {}) as { error?: unknown; siteKey?: unknown };
  return error === "check" && typeof siteKey === "string" ? siteKey : null;
};

/** `getToken` runs only if the server asks for a Turnstile token. */
export async function sendSignup(
  signup: Signup & { consent: boolean; website: string },
  getToken: (siteKey: string) => Promise<string>,
) {
  try {
    await sendForm("/api/join", signup);
  } catch (error) {
    const siteKey = error instanceof NotSaved ? siteKeyIn(error.answer) : null;
    if (!siteKey) throw error;
    await sendForm("/api/join", { ...signup, token: await getToken(siteKey) });
  }
}
