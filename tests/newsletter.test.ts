import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { onRequestPost } from "../functions/api/join.ts";

const ORIGIN = "https://techimmigrants.com";
const kit = { KIT_API_KEY: "test-key", KIT_FORM_ID: "42" };
const signup = { email: "sara@example.com", country: "FI", consent: true, locale: "fa", website: "" };
const file = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

/** The parts of D1 the function uses, backed by SQLite and the real migrations. */
function database(...migrations: string[]) {
  const sqlite = new DatabaseSync(":memory:");
  for (const name of migrations) sqlite.exec(file(`migrations/${name}.sql`));
  const binding = {
    prepare: (sql: string) => ({
      bind: (...values: (string | null)[]) => ({
        run: async () => sqlite.prepare(sql).run(...values),
        all: async () => ({ results: sqlite.prepare(sql).all(...values) }),
      }),
    }),
  };
  return { binding, sqlite, rows: () => sqlite.prepare("select * from newsletter_signups").all() };
}
const current = () => database("0003_newsletter_signups", "0004_newsletter_sync");

/** Signs up with Kit replaced by a stand-in, and waits for the background work. */
async function join(body: object, env: object, kitStatus = 201, kitState = "active") {
  const calls: { path: string; body: unknown }[] = [];
  const background: Promise<unknown>[] = [];
  const original = { fetch: globalThis.fetch, error: console.error };
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ path: new URL(url).pathname, body: JSON.parse(init.body as string) });
    const reply = { subscriber: { state: kitState }, tag: { id: 7 } };
    return Response.json(reply, { status: kitStatus });
  }) as never;
  console.error = () => {};
  try {
    const request = new Request(`${ORIGIN}/api/join`, {
      method: "POST",
      headers: { Origin: ORIGIN },
      body: JSON.stringify(body),
    });
    const waitUntil = (work: Promise<unknown>) => background.push(work);
    const response = await onRequestPost({ env, request, waitUntil } as never);
    await Promise.all(background);
    return { status: response.status, reply: await response.json(), calls };
  } finally {
    globalThis.fetch = original.fetch;
    console.error = original.error;
  }
}

test("a signup is on the Kit list right away, with its language, country and tags", async () => {
  const { binding, rows } = current();
  const { reply, calls } = await join(signup, { SURVEY_DB: binding, ...kit });

  assert.deepEqual(reply, { ok: true });
  assert.deepEqual(calls, [
    {
      path: "/v4/subscribers",
      body: {
        email_address: "sara@example.com",
        state: "active",
        fields: { language: "fa", country: "FI" },
      },
    },
    { path: "/v4/tags", body: { name: "عضویت از سایت" } },
    { path: "/v4/tags/7/subscribers", body: { email_address: "sara@example.com" } },
    { path: "/v4/tags", body: { name: "فنلاند" } },
    { path: "/v4/tags/7/subscribers", body: { email_address: "sara@example.com" } },
  ]);
  assert.ok(rows()[0].synced_on);
});

test("someone who had unsubscribed is asked by Kit to confirm", async () => {
  const { binding } = current();
  const { calls } = await join(signup, { SURVEY_DB: binding, ...kit }, 200, "cancelled");
  assert.deepEqual(calls[1], {
    path: "/v4/forms/42/subscribers",
    body: { email_address: "sara@example.com" },
  });
});

test("signups collected before Kit, or refused by it, go along with later ones", async () => {
  const { binding, rows } = current();
  const early = await join(signup, { SURVEY_DB: binding });
  assert.deepEqual(early.reply, { ok: true });
  assert.equal(early.calls.length, 0);

  const env = { SURVEY_DB: binding, ...kit };
  const refused = await join({ ...signup, email: "ali@example.com" }, env, 500);
  assert.equal(refused.status, 201);
  assert.ok(rows().every((row) => row.synced_on === null));

  // Each new signup takes one waiting signup along.
  await join({ ...signup, email: "mina@example.com" }, env);
  await join({ ...signup, email: "omid@example.com" }, env);
  assert.equal(rows().length, 4);
  assert.ok(rows().every((row) => row.synced_on));
});

test("signing up again reaches Kit at most once a day", async () => {
  const { binding, sqlite } = current();
  const env = { SURVEY_DB: binding, ...kit };
  await join(signup, env);
  assert.equal((await join(signup, env)).calls.length, 0);

  sqlite.exec("update newsletter_signups set synced_on = '2026-01-01'");
  assert.equal((await join(signup, env)).calls.length, 5);
});

test("an early signup without a country goes to Kit with only the site's tag", async () => {
  const { binding, sqlite, rows } = current();
  sqlite.exec(
    `insert into newsletter_signups (email, country, locale, consented_on, consent_version)
     values ('early@example.com', null, 'fa', '2026-12-24', '2026-12-24')`,
  );
  const { calls } = await join(signup, { SURVEY_DB: binding, ...kit });
  const early = calls.filter(({ body }) => (body as { email_address?: string }).email_address === "early@example.com");
  assert.deepEqual(early.map(({ path }) => path), ["/v4/subscribers", "/v4/tags/7/subscribers"]);
  assert.ok(rows().every((row) => row.synced_on));
});

test("a signup is still saved if the Kit migration hasn't run", async () => {
  const { binding, rows } = database("0003_newsletter_signups");
  assert.equal((await join(signup, { SURVEY_DB: binding, ...kit })).status, 201);
  assert.equal(rows().length, 1);
});

test("the email template reads right to left and has what Kit requires", () => {
  const template = file("email/newsletter-fa.html");
  for (const tag of ["message_content", "unsubscribe_url", "address"]) {
    assert.match(template, new RegExp(`\\{\\{ ${tag} \\}\\}`));
  }
  assert.match(template, /<div dir="rtl" lang="fa"/);
});
