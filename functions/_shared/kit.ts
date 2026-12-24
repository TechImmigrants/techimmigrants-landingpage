// Passes newsletter signups to Kit (https://developers.kit.com), which sends the emails.

export interface KitEnv {
  /** Kit > Settings > Developer. Keep it secret. */
  KIT_API_KEY?: string;
  /** A Kit form with "Auto-confirm new subscribers" off. Only used to win back people who unsubscribed. */
  KIT_FORM_ID?: string;
}

interface Signup {
  email: string;
  locale: string;
  country: string | null;
}

const API = "https://api.kit.com/v4";
const TIMEOUT_MS = 10_000;
const BATCH = 5;

export const kitReady = (env: KitEnv) => Boolean(env.KIT_API_KEY && env.KIT_FORM_ID);

async function call(env: KitEnv, path: string, body: unknown) {
  const response = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Kit-Api-Key": env.KIT_API_KEY! },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Kit answered ${response.status} to ${path}`);
  return response.json();
}

async function addToKit(env: KitEnv, { email, locale, country }: Signup) {
  const fields = country ? { language: locale, country } : { language: locale };
  const { subscriber } = (await call(env, "/subscribers", {
    email_address: email,
    state: "active",
    fields,
  })) as { subscriber: { state: string } };
  // Kit doesn't change the state of someone it already knows. A person who had
  // unsubscribed has to confirm by email, which adding them to the form sends.
  if (subscriber.state !== "active") {
    await call(env, `/forms/${env.KIT_FORM_ID}/subscribers`, { email_address: email });
  }
}

/**
 * Sends `email` to Kit, plus a few earlier signups that never got there. A signup
 * that fails keeps its null synced_on, so a later one tries it again.
 */
export async function syncToKit(db: D1Database, env: KitEnv, email: string) {
  const today = new Date().toISOString().slice(0, 10);
  try {
    // Someone who signs up again may have unsubscribed. Once a day at most, so the
    // form can't be used to flood an inbox.
    await db
      .prepare("update newsletter_signups set synced_on = null where email = ? and synced_on < ?")
      .bind(email, today)
      .run();
    const { results } = await db
      .prepare(
        `select email, locale, country from newsletter_signups
         where synced_on is null order by email = ? desc, random() limit ${BATCH}`,
      )
      .bind(email)
      .all<Signup>();

    for (const signup of results) {
      try {
        await addToKit(env, signup);
        await db
          .prepare("update newsletter_signups set synced_on = ? where email = ?")
          .bind(today, signup.email)
          .run();
      } catch (error) {
        console.error("newsletter sync failed", error);
      }
    }
  } catch (error) {
    console.error("newsletter sync failed", error);
  }
}
