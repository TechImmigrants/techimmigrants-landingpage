// Asks the site-helper worker (workers/site-helper) whether a caller is over its limit.

export interface GuardEnv {
  GUARD?: Fetcher;
}

/** Its limiters, see workers/site-helper/wrangler.toml. */
type Limit = "join" | "request" | "sync";

const TIMEOUT_MS = 2_000;

/** False when the worker is missing or fails, so that people can always sign up. */
export async function overLimit(env: GuardEnv, limit: Limit, key: string) {
  if (!env.GUARD) return false;
  try {
    const response = await env.GUARD.fetch(`https://guard/${limit}`, {
      method: "POST",
      body: key,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return response.status === 429;
  } catch (error) {
    console.error("limit not checked", error);
    return false;
  }
}
