import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { onRequest } from "../functions/_middleware.ts";
import { onRequestPost } from "../functions/api/join.ts";
import { sendSignup } from "../src/join/api.ts";
import { joinPath } from "../src/join/content.ts";
import { CONSENT_VERSION, parseSignup } from "../src/join/schema.ts";
import { surveyPath } from "../src/member-survey/content.ts";

const URL_ = "https://techimmigrants.com/api/join";
const ORIGIN = "https://techimmigrants.com";
const valid = { email: "a@example.com", country: "FI", consent: true, locale: "fa", website: "" };

const projectFile = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

/** The part of D1 the function uses, backed by SQLite and the real migrations. */
function database() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(projectFile("migrations/0001_member_survey.sql"));
  sqlite.exec(projectFile("migrations/0003_newsletter_signups.sql"));
  const binding = {
    prepare: (sql: string) => ({
      bind: (...values: (string | null)[]) => ({
        run: async () => sqlite.prepare(sql).run(...values),
      }),
    }),
  };
  return {
    binding,
    rows: () => sqlite.prepare("select * from newsletter_signups").all().map((row) => ({ ...row })),
  };
}

function post(
  body: unknown,
  { db, headers = { Origin: ORIGIN } }: { db?: unknown; headers?: Record<string, string> } = {},
) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  const request = new Request(URL_, { method: "POST", headers, body: text });
  const context = { env: { SURVEY_DB: db }, request };
  return onRequestPost(context as never) as unknown as Promise<Response>;
}

/** Runs `action` with console.error captured, for failures that are meant to be logged. */
async function quietly<T>(action: () => Promise<T>) {
  const original = console.error;
  console.error = () => {};
  try {
    return await action();
  } finally {
    console.error = original;
  }
}

test("saves the email, country, language and the consent given", async () => {
  const { binding, rows } = database();
  const response = await post({ ...valid, email: " A@Example.com " }, { db: binding });

  assert.equal(response.status, 201);
  const [{ consented_on, ...row }, ...others] = rows();
  assert.equal(others.length, 0);
  assert.deepEqual(row, {
    email: "a@example.com",
    country: "FI",
    locale: "fa",
    consent_version: CONSENT_VERSION,
  });
  assert.match(consented_on as string, /^\d{4}-\d{2}-\d{2}$/);
});

test("country is optional", async () => {
  const { binding, rows } = database();
  assert.equal((await post({ ...valid, country: null }, { db: binding })).status, 201);
  assert.equal(rows()[0].country, null);
});

test("a repeated signup changes nothing and gets the same reply", async () => {
  const { binding, rows } = database();
  const first = await post(valid, { db: binding });
  const before = rows();
  const second = await post(
    { ...valid, email: "A@EXAMPLE.COM", country: "DE", locale: "en" },
    { db: binding },
  );

  assert.deepEqual(rows(), before);
  assert.equal(second.status, first.status);
  assert.equal(await second.text(), await first.text());
});

test("rejects malformed values by field and never signs up without consent", () => {
  const field = (input: unknown) => {
    const result = parseSignup(input);
    return result.ok === false ? result.field : null;
  };
  assert.equal(field(null), "body");
  assert.equal(field([]), "body");
  for (const email of [undefined, 7, "", "nope", "a@b", "a b@example.com", "a@example.com,b@example.com"]) {
    assert.equal(field({ ...valid, email }), "email", String(email));
  }
  assert.equal(field({ ...valid, email: `${"x".repeat(250)}@example.com` }), "email");
  for (const country of ["", "ZZ", "fi", 7]) assert.equal(field({ ...valid, country }), "country");
  for (const consent of [undefined, false, "true", 1]) {
    assert.equal(field({ ...valid, consent }), "consent");
  }
  assert.equal(field(valid), null);
});

test("stores nothing from another origin, a bad or oversized body, or a filled honeypot", async () => {
  const { binding, rows } = database();
  const status = async (body: unknown, headers?: Record<string, string>) =>
    (await post(body, { db: binding, headers })).status;

  assert.equal(await status(valid, {}), 403);
  assert.equal(await status(valid, { Origin: "https://evil.example" }), 403);
  assert.equal(await status("not json"), 400);
  assert.equal(await status({ ...valid, consent: false }), 400);
  assert.equal(await status({ ...valid, padding: "x".repeat(5000) }), 413);
  assert.equal(await status({ ...valid, website: "https://spam.example" }), 400);
  assert.deepEqual(rows(), []);
});

test("reports a failure when the database is missing or refuses the write", async () => {
  await quietly(async () => {
    assert.equal((await post(valid)).status, 503);

    const failing = {
      prepare: () => ({ bind: () => ({ run: () => Promise.reject(new Error("D1_ERROR")) }) }),
    };
    assert.equal((await post(valid, { db: failing })).status, 503);
  });
});

test("the form treats only a confirmed save as success", async (t) => {
  const signup = { email: "a@example.com", country: null, locale: "en", consent: true, website: "" } as const;
  const respond = (status: number) =>
    t.mock.method(globalThis, "fetch", async () => new Response("{}", { status }));

  respond(201);
  await sendSignup(signup);
  for (const status of [200, 400, 404, 503]) {
    respond(status);
    await assert.rejects(sendSignup(signup), /not saved/);
  }
});

test("signup and survey each have their own address in both languages", () => {
  assert.deepEqual(joinPath, { en: "/en/join", fa: "/fa/join" });
  assert.deepEqual(surveyPath, { en: "/survey", fa: "/fa/survey" });

  const english = projectFile("src/english/EnglishRoutes.tsx");
  assert.match(english, /path="\/en\/join"[^]*?<JoinPage locale="en"/);
  assert.match(english, /path="\/survey"[^]*?<SurveyPage locale="en"/);
  // Persian routes are relative to the /fa base path.
  const persian = projectFile("src/PersianRoutes.tsx");
  assert.match(persian, /path="\/join"[^]*?<JoinPage locale="fa"/);
  assert.match(persian, /path="\/survey"[^]*?<SurveyPage locale="fa"/);
});

test("/join opens the Persian page and neither language page redirects", async () => {
  const visit = async (path: string) => {
    const page = async () => new Response("page");
    const context = { request: new Request(ORIGIN + path), next: page, env: { ASSETS: { fetch: page } } };
    const response = (await onRequest(context as never)) as unknown as Response;
    return [response.status, response.headers.get("Location")];
  };

  assert.deepEqual(await visit("/join"), [302, "/fa/join"]);
  assert.deepEqual(await visit("/join/"), [302, "/fa/join"]);
  assert.deepEqual(await visit("/join?utm_source=video"), [302, "/fa/join?utm_source=video"]);
  for (const path of [joinPath.fa, joinPath.en, "/", "/joined", "/api/join"]) {
    assert.deepEqual(await visit(path), [200, null], path);
  }
});

test("homepage survey cards lead to the survey", () => {
  const english = projectFile("src/english/content/invitation.ts");
  assert.match(english, /id: "survey"[^}]*href: "\/survey"/);
  assert.doesNotMatch(english, /"\/join"/);
  // Persian links are relative to the /fa base path.
  const persian = projectFile("src/components/landing/CommunitySection.tsx");
  assert.match(persian, /<Link to="\/survey">/);
  assert.doesNotMatch(persian, /to="\/join"/);
});
