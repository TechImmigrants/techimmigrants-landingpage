import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { onRequestPost } from "../functions/api/partner.ts";
import helper from "../workers/site-helper/index.ts";
import { partnersContent } from "../src/partners/content.ts";
import { kindChoices, limits, parsePartnerRequest, partnershipKinds } from "../src/partners/schema.ts";
import { readMail } from "./support/mail.ts";

const ORIGIN = "https://techimmigrants.com";
const valid = {
  kinds: ["promotion", "live"],
  company: "شرکت نمونه",
  name: "سارا نمونه",
  email: "a@example.com",
  link: "example.com",
  message: "برای بهار",
  locale: "fa",
  website: "",
};

/** The part of D1 the function uses, backed by SQLite and the real migration. */
function database() {
  const sqlite = new DatabaseSync(":memory:");
  const migration = new URL("../migrations/0007_partner_requests.sql", import.meta.url);
  sqlite.exec(readFileSync(migration, "utf8"));
  const binding = {
    prepare: (sql: string) => ({
      bind: (...values: (string | null)[]) => ({
        run: async () => ({ meta: sqlite.prepare(sql).run(...values) }),
        first: async () => sqlite.prepare(sql).get(...values),
      }),
    }),
  };
  return {
    binding,
    rows: () => sqlite.prepare("select * from partner_requests").all().map((row) => ({ ...row })),
  };
}

async function post(
  body: unknown,
  env: Record<string, unknown>,
  headers: Record<string, string> = { Origin: ORIGIN },
) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  const request = new Request(`${ORIGIN}/api/partner`, { method: "POST", headers, body: text });
  const background: Promise<unknown>[] = [];
  const waitUntil = (work: Promise<unknown>) => background.push(work);
  const response = (await onRequestPost({ env, request, waitUntil } as never)) as unknown as Response;
  await Promise.all(background);
  return response.status;
}

test("saves what the person typed and the day, and nothing else", async () => {
  const { binding, rows } = database();
  const headers = { Origin: ORIGIN, "CF-Connecting-IP": "192.0.2.1", "User-Agent": "test" };
  const body = { ...valid, email: " A@Example.com ", company: " شرکت نمونه " };
  assert.equal(await post(body, { SURVEY_DB: binding }, headers), 201);

  const [{ received_on, ...row }, ...others] = rows();
  assert.equal(others.length, 0);
  assert.deepEqual(row, {
    id: 1,
    kinds: "live,promotion",
    company: "شرکت نمونه",
    name: "سارا نمونه",
    email: "a@example.com",
    link: "https://example.com/",
    message: "برای بهار",
    locale: "fa",
  });
  assert.match(received_on as string, /^\d{4}-\d{2}-\d{2}$/);
});

test("sending the same request again keeps one row, and a changed one is new", async () => {
  const { binding, rows } = database();
  const send = (changes = {}) => post({ ...valid, link: "", message: "", ...changes }, { SURVEY_DB: binding });
  assert.equal(await send(), 201);
  assert.equal(await send(), 201);
  assert.equal(rows().length, 1);
  assert.deepEqual([rows()[0].link, rows()[0].message], [null, null]);

  for (const change of [{ message: "سلام" }, { kinds: ["jobs"] }, { company: "یکی دیگه" }]) {
    assert.equal(await send(change), 201);
  }
  assert.equal(rows().length, 4);
});

test("the longest answers in Persian fit", async () => {
  const { binding, rows } = database();
  const fill = (length: number) => "ی".repeat(length);
  const body = {
    ...valid,
    kinds: [...kindChoices],
    company: fill(limits.company),
    name: fill(limits.name),
    message: fill(limits.message),
    link: `https://example.com/${"x".repeat(limits.link - 20)}`,
  };
  assert.equal(await post(body, { SURVEY_DB: binding }), 201);
  assert.equal(rows().length, 1);
});

test("names the first field that is missing, too long or malformed", () => {
  const field = (changes: object) => {
    const result = parsePartnerRequest({ ...valid, ...changes });
    return result.ok === false ? result.field : null;
  };
  assert.equal(field({}), null);
  for (const input of [null, [], "x"]) assert.deepEqual(parsePartnerRequest(input), { ok: false, field: "body" });
  for (const kinds of [undefined, [], "live", ["live", "nope"], [7]]) assert.equal(field({ kinds }), "kinds");
  for (const key of ["company", "name"] as const) {
    for (const value of [undefined, 7, "  ", "x".repeat(limits[key] + 1)]) assert.equal(field({ [key]: value }), key);
  }
  for (const email of [undefined, "nope", "a@b"]) assert.equal(field({ email }), "email");
  for (const link of [7, "nope", "javascript:alert(1)"]) assert.equal(field({ link }), "link");
  assert.equal(field({ message: "x".repeat(limits.message + 1) }), "message");
});

test("a message is only needed for something that isn't on the list", () => {
  assert.equal(parsePartnerRequest({ ...valid, message: "" }).ok, true);
  assert.deepEqual(parsePartnerRequest({ ...valid, kinds: ["live", "other"], message: " " }), {
    ok: false,
    field: "message",
  });
});

test("stores nothing from another origin, a bad or oversized body, or a filled honeypot", async () => {
  const { binding, rows } = database();
  const env = { SURVEY_DB: binding };
  assert.equal(await post(valid, env, {}), 403);
  assert.equal(await post(valid, env, { Origin: "https://evil.example" }), 403);
  assert.equal(await post("not json", env), 400);
  assert.equal(await post({ ...valid, kinds: [] }, env), 400);
  assert.equal(await post({ ...valid, padding: "x".repeat(9000) }, env), 413);
  assert.equal(await post({ ...valid, website: "https://spam.example" }, env), 400);
  assert.deepEqual(rows(), []);
});

test("has its own limit, and reports a failure when the request can't be saved", async (t) => {
  t.mock.method(console, "error", () => {});
  const { binding, rows } = database();
  const keys: string[] = [];
  const GUARD = {
    fetch: async (_url: string, init: RequestInit) => {
      keys.push(String(init.body));
      return new Response(null, { status: 429 });
    },
  };
  const headers = { Origin: ORIGIN, "CF-Connecting-IP": "192.0.2.1" };
  assert.equal(await post(valid, { SURVEY_DB: binding, GUARD }, headers), 429);
  assert.deepEqual([keys, rows()], [["partner 192.0.2.1"], []]);

  assert.equal(await post(valid, {}), 503);
  const failing = { prepare: () => ({ bind: () => ({ run: () => Promise.reject(new Error("D1_ERROR")) }) }) };
  assert.equal(await post(valid, { SURVEY_DB: failing }), 503);
});

/** The real site-helper worker, with a stand-in for Cloudflare's email. */
function mailbox(send?: () => Promise<never>) {
  const emails: { to: string; raw: string }[] = [];
  const env = {
    JOIN: { limit: async () => ({ success: true }) },
    EMAIL: { send: send ?? (async (email: { to: string; raw: string }) => void emails.push(email)) },
    NOTIFY_TO: "sahar@example.com",
  };
  const GUARD = { fetch: (url: string, init: RequestInit) => helper.fetch(new Request(url, init), env as never) };
  return { emails, GUARD };
}

test("Sahar gets one email about a new request and can reply to it", async () => {
  const { binding } = database();
  const { emails, GUARD } = mailbox();
  const body = { ...valid, kinds: ["live", "other"], company: "A <b>&\n Co" };
  for (let n = 0; n < 2; n++) assert.equal(await post(body, { SURVEY_DB: binding, GUARD }), 201);

  assert.equal(emails.length, 1);
  const email = readMail(emails[0].raw);
  assert.equal(emails[0].to, "sahar@example.com");
  // Gmail answers from the address in To, and to the one in Reply-To.
  assert.deepEqual([email.headers.To, email.headers["Reply-To"]], ["sahar@techimmigrants.com", "a@example.com"]);
  assert.equal(email.subject, "درخواست همکاری: A <b>& Co");
  for (const part of ["سارا نمونه", "https://example.com/", "اسپانسر یه لایو بشید، یه ایده‌ی دیگه", "برای بهار"]) {
    assert.ok(email.text.includes(part), part);
  }
  assert.ok(email.html.includes("A &lt;b&gt;&amp;"));
});

test("a flood of requests is saved without filling the inbox", async () => {
  const { binding, rows } = database();
  const { emails, GUARD } = mailbox();
  for (let n = 0; n < 25; n++) {
    assert.equal(await post({ ...valid, company: `Company ${n}` }, { SURVEY_DB: binding, GUARD }), 201);
  }
  assert.deepEqual([rows().length, emails.length], [25, 20]);
});

test("a request is saved even when the email can't be sent", async (t) => {
  const logged = t.mock.method(console, "error", () => {});
  const { binding, rows } = database();
  const { GUARD } = mailbox(() => Promise.reject(new Error("E_DELIVERY_FAILED")));
  assert.equal(await post(valid, { SURVEY_DB: binding, GUARD }), 201);
  assert.equal(rows().length, 1);
  assert.equal(logged.mock.callCount(), 1);
});

test("both languages describe every kind of partnership and every error", () => {
  const { en, fa } = partnersContent;
  for (const t of [en, fa]) assert.deepEqual(Object.keys(t.ideas.items), [...partnershipKinds]);
  assert.deepEqual(Object.keys(fa.form.errors), Object.keys(en.form.errors));
});
