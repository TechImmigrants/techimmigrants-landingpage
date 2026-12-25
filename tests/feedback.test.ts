import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { onRequestPost } from "../functions/api/feedback.ts";
import { sendFeedback } from "../src/feedback/api.ts";
import { feedbackErrors } from "../src/feedback/content.ts";
import { MAX_MESSAGE, parseFeedback } from "../src/feedback/schema.ts";
import { sendFailure } from "../src/lib/sendForm.ts";

const URL_ = "https://techimmigrants.com/api/feedback";
const ORIGIN = "https://techimmigrants.com";
const valid = { rating: 4, message: "سایت خیلی خوبه 👏", referral: "telegram", website: "" };
const migration = readFileSync(
  new URL("../migrations/0002_site_feedback.sql", import.meta.url),
  "utf8",
);

/** The part of D1 the function uses, backed by SQLite and the real migration. */
function database() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(migration);
  const binding = {
    prepare: (sql: string) => ({
      bind: (...values: (string | number | null)[]) => ({
        run: async () => sqlite.prepare(sql).run(...values),
      }),
    }),
  };
  return { binding, rows: () => sqlite.prepare("select * from site_feedback").all() };
}

function post(
  body: BodyInit,
  { db, headers = { Origin: ORIGIN } }: { db?: unknown; headers?: Record<string, string> } = {},
) {
  const request = new Request(URL_, { method: "POST", headers, body, duplex: "half" } as RequestInit);
  const context = { env: { FEEDBACK_DB: db }, request };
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

test("saves the rating, message and referral, then confirms", async () => {
  const { binding, rows } = database();
  const response = await post(JSON.stringify(valid), { db: binding });

  assert.equal(response.status, 201);
  const [row, ...others] = rows();
  assert.equal(others.length, 0);
  assert.equal(row.rating, 4);
  assert.equal(row.message, valid.message);
  assert.equal(row.referral, "telegram");
  assert.ok(!Number.isNaN(Date.parse(row.received_at as string)));
});

test("rating and referral are optional", async () => {
  const { binding, rows } = database();
  const response = await post(JSON.stringify({ message: " سلام " }), { db: binding });

  assert.equal(response.status, 201);
  const [row] = rows();
  assert.deepEqual([row.rating, row.message, row.referral], [null, "سلام", null]);
});

test("rejects malformed values by field", () => {
  const field = (input: unknown) => {
    const result = parseFeedback(input);
    return result.ok === false ? result.field : null;
  };
  assert.equal(field(null), "body");
  assert.equal(field([]), "body");
  for (const rating of [0, 6, 2.5, "5"]) assert.equal(field({ ...valid, rating }), "rating");
  for (const message of [undefined, 7, "  \n ", "x".repeat(MAX_MESSAGE + 1)]) {
    assert.equal(field({ ...valid, message }), "message");
  }
  assert.equal(field({ ...valid, referral: "tiktok" }), "referral");
  assert.equal(field({ ...valid, message: "x".repeat(MAX_MESSAGE) }), null);
});

test("stores nothing from another origin, a bad body or a filled honeypot", async () => {
  const { binding, rows } = database();
  const body = JSON.stringify(valid);
  const status = async (...args: Parameters<typeof post>) => (await post(...args)).status;

  assert.equal(await status(body, { db: binding, headers: {} }), 403);
  assert.equal(await status(body, { db: binding, headers: { Origin: "https://evil.example" } }), 403);
  assert.equal(await status("not json", { db: binding }), 400);
  assert.equal(await status(JSON.stringify({ ...valid, rating: 9 }), { db: binding }), 400);
  assert.equal(
    await status(JSON.stringify({ ...valid, website: "https://spam.example" }), { db: binding }),
    400,
  );
  assert.deepEqual(rows(), []);
});

test("limits body size even when no length is declared", async () => {
  const { binding, rows } = database();
  const oversized = JSON.stringify({ ...valid, padding: "x".repeat(20_000) });

  const declared = await post(oversized, {
    db: binding,
    headers: { Origin: ORIGIN, "Content-Length": String(oversized.length) },
  });
  assert.equal(declared.status, 413);

  const streamed = await post(new Blob([oversized]).stream(), { db: binding });
  assert.equal(streamed.status, 413);
  assert.deepEqual(rows(), []);
});

test("the longest allowed message fits within the body limit", async () => {
  const { binding, rows } = database();
  const message = "\u200c\u0633".repeat(MAX_MESSAGE / 2 - 1) + "آخ";
  const response = await post(JSON.stringify({ ...valid, message }), { db: binding });

  assert.equal(response.status, 201);
  assert.equal(rows()[0].message, message);
});

test("reports a failure when the database is missing or refuses the write", async () => {
  await quietly(async () => {
    assert.equal((await post(JSON.stringify(valid))).status, 503);

    const failing = {
      prepare: () => ({ bind: () => ({ run: () => Promise.reject(new Error("D1_ERROR")) }) }),
    };
    assert.equal((await post(JSON.stringify(valid), { db: failing })).status, 503);
  });
});

test("the form treats only a confirmed save as success", async (t) => {
  const feedback = { rating: null, message: "سلام", referral: null, website: "" };
  const respond = (status: number) =>
    t.mock.method(globalThis, "fetch", async () => new Response("{}", { status }));

  respond(201);
  await sendFeedback(feedback);
  for (const status of [200, 400, 404, 503]) {
    respond(status);
    await assert.rejects(sendFeedback(feedback), /not saved/);
  }
});

test("the form says it wasn't saved only when the server refused it", async (t) => {
  const feedback = { rating: null, message: "سلام", referral: null, website: "" };
  const shownAfter = async (answer: () => Promise<Response>) => {
    t.mock.method(globalThis, "fetch", answer);
    return sendFeedback(feedback).then(() => null, (error) => feedbackErrors[sendFailure(error)]);
  };

  assert.match((await shownAfter(async () => new Response("{}", { status: 503 }))) ?? "", /ذخیره نشد/);
  const timeout = await shownAfter(() => Promise.reject(new DOMException("timed out", "TimeoutError")));
  assert.match(timeout ?? "", /معلوم نیست/);
  assert.doesNotMatch(timeout ?? "", /ذخیره نشد/);
});

test("limits each network, apart from the other forms", async () => {
  const { binding, rows } = database();
  const keys: unknown[] = [];
  const send = (status: number) => {
    const request = new Request(URL_, {
      method: "POST",
      headers: { Origin: ORIGIN, "CF-Connecting-IP": "192.0.2.1" },
      body: JSON.stringify(valid),
    });
    const GUARD = {
      fetch: async (_: string, init: RequestInit) => {
        keys.push(init.body);
        return new Response(null, { status });
      },
    };
    const context = { env: { FEEDBACK_DB: binding, GUARD }, request };
    return onRequestPost(context as never) as unknown as Promise<Response>;
  };

  assert.equal((await send(429)).status, 429);
  assert.equal(rows().length, 0);
  assert.equal((await send(204)).status, 201);
  assert.deepEqual(keys, ["feedback 192.0.2.1", "feedback 192.0.2.1"]);
});
