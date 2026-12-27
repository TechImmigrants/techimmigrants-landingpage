import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { onRequestPost as join } from "../functions/api/join.ts";
import { onRequestPost as sync } from "../functions/api/newsletter-sync.ts";
import { visitor } from "../functions/_shared/visitor.ts";
import helper from "../workers/site-helper/index.ts";
import { limiters } from "./support/limiters.ts";

const ORIGIN = "https://techimmigrants.com";

/** The site with a real database, and a Kit that refuses calls past `room`. */
function site() {
  const sqlite = new DatabaseSync(":memory:");
  for (const name of ["0003_newsletter_signups", "0004_newsletter_sync"]) {
    sqlite.exec(readFileSync(new URL(`../migrations/${name}.sql`, import.meta.url), "utf8"));
  }
  const SURVEY_DB = {
    prepare: (sql: string) => ({
      bind: (...values: (string | number | null)[]) => ({
        run: async () => sqlite.prepare(sql).run(...values),
        all: async () => ({ results: sqlite.prepare(sql).all(...values) }),
      }),
    }),
  };
  const env: Record<string, unknown> = { SURVEY_DB, KIT_API_KEY: "test-key", KIT_FORM_ID: "42" };
  const kit = { room: Infinity, calls: 0, tagsAsked: 0, list: new Set<string>() };

  async function run(handler: unknown, path: string, headers: object, body?: object) {
    const original = { fetch: globalThis.fetch, error: console.error };
    const background: Promise<unknown>[] = [];
    globalThis.fetch = (async (url: string, init: RequestInit) => {
      kit.calls++;
      const { pathname } = new URL(url);
      if (pathname === "/v4/tags") kit.tagsAsked++;
      if (pathname.startsWith("/v4/tags")) return Response.json({ tag: { id: 7 } });
      if (kit.list.size >= kit.room) return new Response("Retry later", { status: 429 });
      kit.list.add(JSON.parse(init.body as string).email_address);
      return Response.json({ subscriber: { state: "active" } }, { status: 201 });
    }) as never;
    console.error = () => {};
    try {
      const request = new Request(ORIGIN + path, {
        method: "POST",
        headers: { Origin: ORIGIN, ...headers },
        body: body && JSON.stringify(body),
      });
      const waitUntil = (work: Promise<unknown>) => background.push(work);
      const response = await (handler as (context: object) => Promise<Response>)({ env, request, waitUntil });
      await Promise.all(background);
      return response.status;
    } finally {
      globalThis.fetch = original.fetch;
      console.error = original.error;
    }
  }

  const signUp = (email: string, headers = {}) =>
    run(join, "/api/join", headers, { email, country: "FI", consent: true, locale: "fa", website: "" });
  const waiting = () =>
    sqlite.prepare("select email from newsletter_signups where synced_on is null").all().length;
  return { env, kit, signUp, waiting, sync: () => run(sync, "/api/newsletter-sync", {}) };
}

test("everyone who signs up during a rush reaches Kit once it has room again", async () => {
  const { kit, signUp, waiting, sync } = site();
  kit.room = 10;
  for (let n = 0; n < 100; n++) assert.equal(await signUp(`p${n}@example.com`), 201);
  assert.equal(waiting(), 90);
  // One call for each person refused, and five for the others: a refused call isn't followed by more.
  assert.equal(kit.calls, 90 + 10 * 5);

  kit.room = Infinity;
  kit.tagsAsked = 0;
  for (let run = 0; run < 6; run++) assert.equal(await sync(), 204);
  // Everyone in a run shares the two tags that were looked up once.
  assert.equal(kit.tagsAsked, 12);
  assert.equal(waiting(), 0);
  assert.equal(kit.list.size, 100);
});

test("the schedule stops at the first refusal and does nothing without Kit", async () => {
  const { env, kit, signUp, sync } = site();
  kit.room = 0;
  for (const name of ["a", "b", "c"]) await signUp(`${name}@example.com`);
  kit.calls = 0;
  await sync();
  assert.equal(kit.calls, 1);

  delete env.KIT_API_KEY;
  assert.equal(await sync(), 503);
});

test("one network can't flood the form, and others aren't held up", async () => {
  const { env, signUp } = site();
  const { counts, ...limits } = limiters();
  env.GUARD = { fetch: (url: string, init: RequestInit) => helper.fetch(new Request(url, init), limits as never) };

  const from = (ip: string) => ({ "CF-Connecting-IP": ip });
  for (let n = 0; n < 20; n++) assert.equal(await signUp(`a${n}@example.com`, from("192.0.2.1")), 201);
  assert.equal(await signUp("late@example.com", from("192.0.2.1")), 429);
  assert.equal(await signUp("other@example.com", from("192.0.2.2")), 201);

  // Addresses inside one IPv6 network count together.
  await signUp("six@example.com", from("2001:db8:1:2:3:4:5:6"));
  await signUp("seven@example.com", from("2001:db8:1:2:9:9:9:9"));
  assert.equal(counts["JOIN 2001:db8:1:2"], 2);
});

test("an IPv6 network is the same one however its address is written", () => {
  const from = (ip: string) => visitor(new Request(ORIGIN, { headers: { "CF-Connecting-IP": ip } }));
  for (const [network, ...addresses] of [
    ["2001:db8:0:0", "2001:db8::a", "2001:db8::b:c", "2001:db8:0:0:1:2:3:4", "2001:0DB8:0000::1"],
    ["2001:db8:1:0", "2001:db8:1::5", "2001:db8:1:0:9::"],
    ["2001:db8:1:2", "2001:db8:1:2::", "2001:db8:1:2:3:4:5:6"],
    ["0:0:0:0", "::1", "::"],
  ]) {
    for (const ip of addresses) assert.equal(from(ip), network, ip);
  }
  assert.equal(from("192.0.2.1"), "192.0.2.1");
});

test("signing up works when the limit can't be checked", async () => {
  const { env, signUp } = site();
  env.GUARD = { fetch: async () => { throw new Error("down"); } };
  assert.equal(await signUp("a@example.com"), 201);
});
