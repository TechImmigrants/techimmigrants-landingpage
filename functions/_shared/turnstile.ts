// Asks Cloudflare Turnstile whether a person sent the form. Off until both keys are set.

export interface TurnstileEnv {
  /** Public: the form gets it when it needs a token. */
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}

const VERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 5_000;

/** Answers that are about our key or Turnstile itself, not about the token. */
const NOT_THE_TOKEN = ["missing-input-secret", "invalid-input-secret", "internal-error"];

export const turnstileOn = (env: TurnstileEnv) =>
  Boolean(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY);

/** Also true when Turnstile can't tell, so that people can always sign up. */
export async function isPerson(env: TurnstileEnv, token: string) {
  try {
    const response = await fetch(VERIFY, {
      method: "POST",
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY!, response: token }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const { success, "error-codes": codes = [] } = (await response.json()) as {
      success: boolean;
      "error-codes"?: string[];
    };
    if (success) return true;
    if (!codes.some((code) => NOT_THE_TOKEN.includes(code))) return false;
    console.error("signup not checked by Turnstile", codes);
  } catch (error) {
    console.error("signup not checked by Turnstile", error);
  }
  return true;
}
