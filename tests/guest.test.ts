import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { onRequestPost } from "../functions/api/guest.ts";
import { sendGuestRequest } from "../src/guest/api.ts";
import helper from "../workers/site-helper/index.ts";
import { guestPath } from "../src/guest/content.ts";
import { limits, parseGuestRequest, webAddress } from "../src/guest/schema.ts";
import { readMail } from "./support/mail.ts";

const ORIGIN = "https://techimmigrants.com";
const valid = {
  name: "سارا نمونه",
  email: "a@example.com",
  role: "Backend developer",
  topic: "از اپلای تا آفر",
  country: "NL",
  link: "linkedin.com/in/example",
  locale: "fa",
  website: "",
};

const projectFile = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

/** The part of D1 the function uses, backed by SQLite and the real migration. */
function database() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(projectFile("migrations/0005_guest_requests.sql"));
  const binding = {
    prepare: (sql: string) => ({
      bind: (...values: (string | null)[]) => ({
        run: async () => {
          const { changes, lastInsertRowid } = sqlite.prepare(sql).run(...values);
          return { meta: { changes, last_row_id: lastInsertRowid } };
        },
        first: async () => sqlite.prepare(sql).get(...values),
      }),
    }),
  };
  return {
    binding,
    rows: () => sqlite.prepare("select * from guest_requests").all().map((row) => ({ ...row })),
  };
}

async function post(
  body: unknown,
  env: Record<string, unknown>,
  headers: Record<string, string> = { Origin: ORIGIN },
) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  const request = new Request(`${ORIGIN}/api/guest`, { method: "POST", headers, body: text });
  const background: Promise<unknown>[] = [];
  const waitUntil = (work: Promise<unknown>) => background.push(work);
  const response = (await onRequestPost({ env, request, waitUntil } as never)) as unknown as Response;
  await Promise.all(background);
  return response;
}

test("saves what the person typed and the day, and nothing else", async () => {
  const { binding, rows } = database();
  const response = await post(
    { ...valid, email: " A@Example.com ", name: "  سارا نمونه " },
    { SURVEY_DB: binding },
    { Origin: ORIGIN, "CF-Connecting-IP": "192.0.2.1", "User-Agent": "test" },
  );

  assert.equal(response.status, 201);
  const [{ received_on, ...row }, ...others] = rows();
  assert.equal(others.length, 0);
  assert.deepEqual(row, {
    id: 1,
    name: "سارا نمونه",
    email: "a@example.com",
    role: "Backend developer",
    topic: "از اپلای تا آفر",
    country: "NL",
    link: "https://linkedin.com/in/example",
    locale: "fa",
  });
  assert.match(received_on as string, /^\d{4}-\d{2}-\d{2}$/);
});

test("Sahar gets one email about a new request and can reply to it", async (t) => {
  const logged = t.mock.method(console, "error", () => {});
  const { binding, rows } = database();
  const emails: { to: string; raw: string }[] = [];
  const env = {
    JOIN: { limit: async () => ({ success: true }) },
    EMAIL: {
      send: async (email: { to: string; raw: string }) => {
        if (readMail(email.raw).subject.includes("خراب")) throw new Error("E_DELIVERY_FAILED");
        emails.push(email);
      },
    },
    NOTIFY_TO: "sahar@example.com",
  };
  const GUARD = { fetch: (url: string, init: RequestInit) => helper.fetch(new Request(url, init), env as never) };

  for (let n = 0; n < 2; n++) assert.equal((await post(valid, { SURVEY_DB: binding, GUARD })).status, 201);
  assert.equal(emails.length, 1);
  const email = readMail(emails[0].raw);
  assert.equal(emails[0].to, "sahar@example.com");
  // Gmail answers from the address in To, and to the one in Reply-To.
  assert.deepEqual([email.headers.To, email.headers["Reply-To"]], ["sahar@techimmigrants.com", "a@example.com"]);
  assert.equal(email.subject, "درخواست مهمونی لایو: سارا نمونه");
  for (const part of ["Backend developer", "هلند", "https://linkedin.com/in/example", "از اپلای تا آفر"]) {
    assert.ok(email.text.includes(part), part);
  }

  // A failed email is tried twice, and doesn't lose the request.
  assert.equal((await post({ ...valid, name: "خراب" }, { SURVEY_DB: binding, GUARD })).status, 201);
  assert.deepEqual([rows().length, emails.length, logged.mock.callCount()], [2, 1, 1]);
});

test("country and link are optional", async () => {
  const { binding, rows } = database();
  const body = { ...valid, country: null, link: "" };
  assert.equal((await post(body, { SURVEY_DB: binding })).status, 201);
  assert.equal(rows()[0].country, null);
  assert.equal(rows()[0].link, null);
});

test("sending the same request again keeps one row and still says it is saved", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-25T23:59:00Z") });
  const { binding, rows } = database();
  const send = async (changes = {}) =>
    (await post({ ...valid, country: null, link: "", ...changes }, { SURVEY_DB: binding })).status;

  assert.equal(await send(), 201);
  assert.equal(await send({ email: "A@example.com " }), 201);
  t.mock.timers.setTime(Date.parse("2026-12-26T00:01:00Z"));
  assert.equal(await send(), 201);
  assert.equal(rows().length, 1);

  // A corrected answer, someone else, or the same request days later is new.
  const changes = [{ topic: "ویزا" }, { country: "NL" }, { link: "example.com" }, { email: "b@example.com" }];
  for (const change of changes) assert.equal(await send(change), 201);
  assert.equal(rows().length, 5);
  t.mock.timers.setTime(Date.parse("2026-12-29T12:00:00Z"));
  assert.equal(await send(), 201);
  assert.equal(rows().length, 6);
});

test("the longest answers in Persian fit", async () => {
  const { binding, rows } = database();
  const fill = (length: number) => "ی".repeat(length);
  const body = {
    ...valid,
    name: fill(limits.name),
    role: fill(limits.role),
    topic: fill(limits.topic),
    link: `https://example.com/${"x".repeat(limits.link - 20)}`,
  };
  assert.equal((await post(body, { SURVEY_DB: binding })).status, 201);
  assert.equal(rows().length, 1);
});

test("names the first field that is missing, too long or malformed", () => {
  const field = (input: unknown) => {
    const result = parseGuestRequest(input);
    return result.ok === false ? result.field : null;
  };
  assert.equal(field(valid), null);
  assert.equal(field(null), "body");
  assert.equal(field([]), "body");
  for (const key of ["name", "role", "topic"] as const) {
    for (const value of [undefined, 7, "", "   ", "x".repeat(limits[key] + 1)]) {
      assert.equal(field({ ...valid, [key]: value }), key);
    }
  }
  for (const email of [undefined, "", "nope", "a@b"]) assert.equal(field({ ...valid, email }), "email");
  for (const country of ["", "ZZ", 7]) assert.equal(field({ ...valid, country }), "country");
  for (const link of [7, "nope", "not a link", "javascript:alert(1)"]) {
    assert.equal(field({ ...valid, link }), "link", String(link));
  }
});

test("web addresses work without https and only as web addresses", () => {
  assert.equal(webAddress("www.linkedin.com/in/a"), "https://www.linkedin.com/in/a");
  assert.equal(webAddress(" http://example.com "), "http://example.com/");
  for (const text of [
    "", "example", "javascript:alert(1)", "data:text/html,x", "ftp://example.com",
    "https://user:pass@example.com", "example.com/a b", `example.com/${"x".repeat(400)}`,
  ]) {
    assert.equal(webAddress(text), null, text);
  }
});

test("stores nothing from another origin, a bad or oversized body, or a filled honeypot", async () => {
  const { binding, rows } = database();
  const status = async (body: unknown, headers?: Record<string, string>) =>
    (await post(body, { SURVEY_DB: binding }, headers)).status;

  assert.equal(await status(valid, {}), 403);
  assert.equal(await status(valid, { Origin: "https://evil.example" }), 403);
  assert.equal(await status("not json"), 400);
  assert.equal(await status({ ...valid, topic: "" }), 400);
  assert.equal(await status({ ...valid, padding: "x".repeat(9000) }), 413);
  assert.equal(await status({ ...valid, website: "https://spam.example" }), 400);
  assert.deepEqual(rows(), []);
});

test("slows down one network without using up its sign-up limit", async () => {
  const { binding, rows } = database();
  const keys: string[] = [];
  const guard = (status: number) => ({
    fetch: async (url: string, init: RequestInit) => {
      if (url.endsWith("/request")) keys.push(String(init.body));
      return new Response(null, { status });
    },
  });
  const headers = { Origin: ORIGIN, "CF-Connecting-IP": "2001:db8:1:2:3:4:5:6" };

  assert.equal((await post(valid, { SURVEY_DB: binding, GUARD: guard(429) }, headers)).status, 429);
  assert.deepEqual(rows(), []);
  assert.equal((await post(valid, { SURVEY_DB: binding, GUARD: guard(204) }, headers)).status, 201);
  assert.deepEqual(keys, ["guest 2001:db8:1:2", "guest 2001:db8:1:2"]);
});

test("reports a failure when the database is missing or refuses the write", async (t) => {
  t.mock.method(console, "error", () => {});
  assert.equal((await post(valid, {})).status, 503);

  const failing = {
    prepare: () => ({ bind: () => ({ run: () => Promise.reject(new Error("D1_ERROR")) }) }),
  };
  assert.equal((await post(valid, { SURVEY_DB: failing })).status, 503);
});

test("the form treats only a confirmed save as success", async (t) => {
  const request = { ...valid, locale: "fa" } as const;
  const respond = (status: number) =>
    t.mock.method(globalThis, "fetch", async () => new Response("{}", { status }));

  respond(201);
  await sendGuestRequest(request);
  for (const status of [200, 400, 404, 429, 503]) {
    respond(status);
    await assert.rejects(sendGuestRequest(request), /not saved/);
  }
});

test("the page exists in both languages and people can find it", () => {
  assert.deepEqual(guestPath, { en: "/en/guest", fa: "/fa/guest" });
  assert.match(projectFile("src/english/EnglishRoutes.tsx"), /path="\/en\/guest"[^]*?<GuestPage locale="en"/);
  // Persian routes and links are relative to the /fa base path.
  assert.match(projectFile("src/PersianRoutes.tsx"), /path="\/guest"[^]*?<GuestPage locale="fa"/);
  for (const page of ["src/lives/LivesFilm.tsx", "src/components/landing/CommunitySection.tsx"]) {
    assert.match(projectFile(page), /<Link [^>]*to="\/guest"/, page);
  }
});
