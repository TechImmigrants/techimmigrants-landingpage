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
/** Each signup also takes along one that is still waiting, in case the schedule stops. */
const PER_SIGNUP = 2;

/** Everyone who signed up on the site gets this tag. Lists imported in Kit have tags of their own. */
const SITE_TAG = "عضویت از سایت";

/** Tags carry the country's Persian name, so the list in Kit can be filtered by country. */
const countryNames = new Intl.DisplayNames(["fa"], { type: "region" });

/** Kit takes 120 calls a minute for the whole site and answers 429 beyond that. */
class KitBusy extends Error {}

export const kitReady = (env: KitEnv) => Boolean(env.KIT_API_KEY && env.KIT_FORM_ID);

async function call(env: KitEnv, path: string, body: unknown) {
  const response = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Kit-Api-Key": env.KIT_API_KEY! },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 429) throw new KitBusy(`Kit is over its limit at ${path}`);
  if (!response.ok) throw new Error(`Kit answered ${response.status} to ${path}`);
  return response.json();
}

/** Puts a tag on someone. Kit creates the tag, or returns the one it already has. */
async function addTag(env: KitEnv, email: string, name: string, known: Map<string, number>) {
  let id = known.get(name);
  if (id === undefined) {
    const { tag } = (await call(env, "/tags", { name })) as { tag: { id: number } };
    id = tag.id;
    known.set(name, id);
  }
  await call(env, `/tags/${id}/subscribers`, { email_address: email });
}

async function addToKit(env: KitEnv, { email, locale, country }: Signup, tags: Map<string, number>) {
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
  await addTag(env, email, SITE_TAG, tags);
  if (country) await addTag(env, email, countryNames.of(country) ?? country, tags);
}

/**
 * Sends up to `limit` waiting signups to Kit, `first` before the others. A signup
 * that fails keeps its null synced_on, so it is tried again later.
 */
export async function sendWaiting(db: D1Database, env: KitEnv, limit: number, first = "") {
  const today = new Date().toISOString().slice(0, 10);
  const { results } = await db
    .prepare(
      `select email, locale, country from newsletter_signups
       where synced_on is null order by email = ? desc, random() limit ?`,
    )
    .bind(first, limit)
    .all<Signup>();

  const tags = new Map<string, number>();
  for (const signup of results) {
    try {
      await addToKit(env, signup, tags);
      await db
        .prepare("update newsletter_signups set synced_on = ? where email = ?")
        .bind(today, signup.email)
        .run();
    } catch (error) {
      console.error("newsletter sync failed", error);
      // More calls would only take the place of the next person's.
      if (error instanceof KitBusy) return;
    }
  }
}

/** Sends a new signup to Kit. */
export async function syncToKit(db: D1Database, env: KitEnv, email: string) {
  const today = new Date().toISOString().slice(0, 10);
  try {
    // Someone who signs up again may have unsubscribed. Once a day at most, so the
    // form can't be used to flood an inbox.
    await db
      .prepare("update newsletter_signups set synced_on = null where email = ? and synced_on < ?")
      .bind(email, today)
      .run();
    await sendWaiting(db, env, PER_SIGNUP, email);
  } catch (error) {
    console.error("newsletter sync failed", error);
  }
}
