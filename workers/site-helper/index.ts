// Does three things Cloudflare Pages can't: runs on a schedule, limits callers and
// sends email. Only the site can reach it, through its GUARD binding.

interface Limiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

interface Email {
  to: string;
  from: { email: string; name: string };
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}

export interface Env {
  JOIN: Limiter;
  SYNC: Limiter;
  EMAIL: { send(email: Email): Promise<unknown> };
  /** A verified destination address in Cloudflare Email Routing. Kept as a secret. */
  NOTIFY_TO?: string;
}

const SYNC_URL = "https://techimmigrants.com/api/newsletter-sync";
const SENDER = { email: "site@techimmigrants.com", name: "سایت تک ایمیگرنتس" };

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function sendNotice(request: Request, env: Env) {
  if (!env.NOTIFY_TO) return new Response(null, { status: 503 });
  const { subject, text, replyTo } = (await request.json()) as Pick<Email, "subject" | "text" | "replyTo">;
  const html = `<div dir="rtl" style="white-space:pre-wrap;font-size:16px;line-height:1.8">${escapeHtml(text)}</div>`;
  await env.EMAIL.send({ to: env.NOTIFY_TO, from: SENDER, replyTo, subject, text, html });
  return new Response(null, { status: 204 });
}

export default {
  async fetch(request: Request, env: Env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/notify") return sendNotice(request, env);
    const limiter = pathname === "/sync" ? env.SYNC : env.JOIN;
    const { success } = await limiter.limit({ key: await request.text() });
    return new Response(null, { status: success ? 204 : 429 });
  },

  async scheduled() {
    const response = await fetch(SYNC_URL, { method: "POST" });
    if (!response.ok) throw new Error(`newsletter sync answered ${response.status}`);
  },
};
