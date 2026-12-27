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
/** The next request of the day gets one email that says more are waiting, so nobody can flood the inbox. */
const NOTICES_A_DAY = 20;

const tables = { guest_requests: "مهمونی لایو", partner_requests: "همکاری" };

const moreWaiting = (table: keyof typeof tables): Notice => ({
  subject: `درخواست‌های ${tables[table]} بیشتری منتظرن`,
  text: [
    `امروز بیشتر از ${NOTICES_A_DAY.toLocaleString("fa")} درخواست ${tables[table]} رسیده، پس تا فردا برای بقیه ایمیل جدا نمیاد.`,
    `همه‌شون توی دیتابیس سایت، جدول ${table}، ذخیره می‌شن. حتماً یه نگاه بهشون بنداز.`,
  ].join("\n\n"),
  replyTo: "sahar@techimmigrants.com",
});

async function send(guard: Fetcher, notice: Notice) {
  const response = await guard.fetch("https://guard/notify", {
    method: "POST",
    body: JSON.stringify(notice),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`site-helper answered ${response.status}`);
}

/** Call this once the request is in its table, as row `id`. A failure is only logged. */
export async function tellSahar(
  db: D1Database,
  env: GuardEnv,
  table: keyof typeof tables,
  id: number,
  notice: Notice,
) {
  if (!env.GUARD) return;
  try {
    // Counts up to this row, so that of requests arriving together only one is the 21st.
    const row = await db
      .prepare(
        `select count(*) as place from ${table}
         where id <= ?1 and received_on = (select received_on from ${table} where id = ?1)`,
      )
      .bind(id)
      .first<{ place: number }>();
    if (!row || row.place > NOTICES_A_DAY + 1) return;

    const email = row.place > NOTICES_A_DAY ? moreWaiting(table) : notice;
    // A second try, because after the last email of the day nothing else would say so.
    await send(env.GUARD, email).catch(() => send(env.GUARD!, email));
  } catch (error) {
    console.error("notice not sent", error);
  }
}
