// Does three things Cloudflare Pages can't: runs on a schedule, limits callers and
// sends email. Only the site can reach it, through its GUARD binding.

import { EmailMessage } from "cloudflare:email";
import { rawEmail, type Mail } from "./mime.ts";

interface Limiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  JOIN: Limiter;
  REQUEST: Limiter;
  SYNC: Limiter;
  EMAIL: { send(email: EmailMessage): Promise<unknown> };
  /** A verified destination address in Cloudflare Email Routing. Kept as a secret. */
  NOTIFY_TO?: string;
}

const SYNC_URL = "https://techimmigrants.com/api/newsletter-sync";
const SENDER = { email: "site@techimmigrants.com", name: "سایت تک ایمیگرنتس" };

/** Shown as the recipient, so that Gmail answers from this address and not from NOTIFY_TO. */
const SHOWN_TO = "sahar@techimmigrants.com";

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function sendNotice(request: Request, env: Env) {
  if (!env.NOTIFY_TO) return new Response(null, { status: 503 });
  const { subject, text, replyTo } = (await request.json()) as Pick<Mail, "subject" | "text" | "replyTo">;
  const html = `<div dir="rtl" style="white-space:pre-wrap;font-size:16px;line-height:1.8">${escapeHtml(text)}</div>`;
  const raw = rawEmail({ from: SENDER, to: SHOWN_TO, replyTo, subject, text, html });
  await env.EMAIL.send(new EmailMessage(SENDER.email, env.NOTIFY_TO, raw));
  return new Response(null, { status: 204 });
}

export default {
  async fetch(request: Request, env: Env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/notify") return sendNotice(request, env);
    const limiters: Record<string, Limiter> = { "/request": env.REQUEST, "/sync": env.SYNC };
    const { success } = await (limiters[pathname] ?? env.JOIN).limit({ key: await request.text() });
    return new Response(null, { status: success ? 204 : 429 });
  },

  async scheduled() {
    const response = await fetch(SYNC_URL, { method: "POST" });
    if (!response.ok) throw new Error(`newsletter sync answered ${response.status}`);
  },
};
