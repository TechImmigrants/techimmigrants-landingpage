import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { onRequestPost } from "../functions/api/member-survey.ts";
import { sendAnswers } from "../src/member-survey/api.ts";
import { resultFields } from "../src/member-survey/results.ts";

const ORIGIN = "https://techimmigrants.com";
const valid = { country: "FI", stage: "over_5", role: "product", experience: "over_10", website: "" };
const migration = ["0001_member_survey.sql", "0006_survey_role_other.sql"]
  .map((file) => readFileSync(new URL(`../migrations/${file}`, import.meta.url), "utf8"))
  .join("\n");

/** The part of D1 the function uses, backed by SQLite and the real migration. */
function database() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(migration);
  const binding = {
    prepare: (sql: string) => ({
      bind: (...values: (string | null)[]) => () => sqlite.prepare(sql).run(...values),
    }),
    batch: async (statements: (() => unknown)[]) => statements.map((run) => run()),
  };
  return {
    binding,
    answers: () => sqlite.prepare("select * from survey_responses").all(),
    contacts: () => sqlite.prepare("select * from survey_contacts").all(),
  };
}

function post(
  body: BodyInit,
  env: Record<string, unknown> = {},
  headers: Record<string, string> = { Origin: ORIGIN },
) {
  const request = new Request(`${ORIGIN}/api/member-survey`, {
    method: "POST",
    headers,
    body,
    duplex: "half",
  } as RequestInit);
  return onRequestPost({ env, request } as never) as unknown as Promise<Response>;
}

test("saves the answers, and the email apart from them", async () => {
  const { binding, answers, contacts } = database();
  const body = { ...valid, help: ["cv"], locale: "en", email: "a@example.com", consent: true };
  assert.equal((await post(JSON.stringify(body), { SURVEY_DB: binding })).status, 201);

  const [row] = answers();
  assert.deepEqual([row.country, row.locale, row.help], ["FI", "en", '["cv"]']);
  assert.equal(JSON.stringify(row).includes("example.com"), false);
  assert.equal(contacts()[0].email, "a@example.com");
});

test("saves a role in someone's own words, and never publishes it", async () => {
  const { binding, answers, contacts } = database();
  const env = { SURVEY_DB: binding };
  const send = (body: object) => post(JSON.stringify({ ...valid, ...body }), env);

  assert.equal((await send({ role: "other", roleOther: "  معلم   ریاضی " })).status, 201);
  assert.deepEqual([answers()[0].role, answers()[0].role_other], ["other", "معلم ریاضی"]);
  assert.equal(contacts().length, 0);
  assert.equal((resultFields as readonly string[]).includes("role_other"), false);
});

test("a form from before the equipment questions went can still be sent", async () => {
  const { binding, answers } = database();
  const body = { ...valid, equipment: "self", gear: ["laptop"] };
  assert.equal((await post(JSON.stringify(body), { SURVEY_DB: binding })).status, 201);
  assert.deepEqual([answers()[0].equipment, answers()[0].gear], [null, "[]"]);
});

test("refuses other origins, bad or huge bodies and a filled hidden field, and stores nothing", async () => {
  const { binding, answers } = database();
  const env = { SURVEY_DB: binding };
  const body = JSON.stringify(valid);

  assert.equal((await post(body, env, { Origin: "https://evil.example" })).status, 403);
  assert.equal((await post(body, env, {})).status, 403);
  assert.equal((await post("{", env)).status, 400);
  assert.equal((await post(JSON.stringify({ ...valid, role: "x" }), env)).status, 400);
  assert.equal((await post(JSON.stringify({ ...valid, website: "spam" }), env)).status, 400);
  assert.equal(answers().length, 0);
});

test("stops reading a huge body before the end", async () => {
  let chunks = 0;
  const endless = new ReadableStream({
    pull(controller) {
      chunks += 1;
      controller.enqueue(new Uint8Array(1024));
    },
  });
  assert.equal((await post(endless)).status, 413);
  assert.ok(chunks < 10, String(chunks));
});

test("limits each network, apart from the other forms", async () => {
  const { binding, answers } = database();
  const keys: unknown[] = [];
  const guard = (status: number) => ({
    fetch: async (_: string, init: RequestInit) => {
      keys.push(init.body);
      return new Response(null, { status });
    },
  });
  const headers = { Origin: ORIGIN, "CF-Connecting-IP": "192.0.2.1" };
  const send = (status: number) =>
    post(JSON.stringify(valid), { SURVEY_DB: binding, GUARD: guard(status) }, headers);

  assert.equal((await send(429)).status, 429);
  assert.equal(answers().length, 0);
  assert.equal((await send(204)).status, 201);
  assert.deepEqual(keys, ["survey 192.0.2.1", "survey 192.0.2.1"]);
});

test("the form gives up when the server doesn't answer, and only believes 201", async (t) => {
  let signal: AbortSignal | undefined;
  let status = 201;
  t.mock.method(globalThis, "fetch", async (_: unknown, init: RequestInit) => {
    signal = init.signal ?? undefined;
    return new Response("{}", { status });
  });

  await sendAnswers(valid);
  assert.ok(signal instanceof AbortSignal);
  for (status of [200, 400, 429, 503]) await assert.rejects(sendAnswers(valid), String(status));
});
