// Does two things Cloudflare Pages can't: runs on a schedule and limits callers.
// Only the site can reach it, through its GUARD binding.

interface Limiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  JOIN: Limiter;
  SYNC: Limiter;
}

const SYNC_URL = "https://techimmigrants.com/api/newsletter-sync";

export default {
  async fetch(request: Request, env: Env) {
    const limiter = new URL(request.url).pathname === "/sync" ? env.SYNC : env.JOIN;
    const { success } = await limiter.limit({ key: await request.text() });
    return new Response(null, { status: success ? 204 : 429 });
  },

  async scheduled() {
    const response = await fetch(SYNC_URL, { method: "POST" });
    if (!response.ok) throw new Error(`newsletter sync answered ${response.status}`);
  },
};
