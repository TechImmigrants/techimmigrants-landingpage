import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";

import { onRequestPost } from "../functions/api/join.ts";
import { sendSignup } from "../src/join/api.ts";

const ORIGIN = "https://techimmigrants.com";
const keys = { TURNSTILE_SITE_KEY: "site-key", TURNSTILE_SECRET_KEY: "secret-key" };
const signup = { email: "a@example.com", country: "FI", locale: "fa", consent: true, website: "" } as const;

/** The site, with the keys in `env`. Turnstile gives `verdict`. */
function site(t: TestContext, env: object, verdict: () => Response = () => Response.json({ success: true })) {
  const saved: unknown[] = [];
  const asked: string[] = [];
  const limited: unknown[] = [];
  const SURVEY_DB = {
    prepare: () => ({ bind: (email: string) => ({ run: async () => void saved.push(email) }) }),
  };
  const GUARD = {
    fetch: async (_: string, init: RequestInit) => {
      limited.push(init.body);
      return new Response(null, { status: 204 });
    },
  };
  const join = (body: object) => {
    const init = { method: "POST", headers: { Origin: ORIGIN }, body: JSON.stringify(body) };
    const request = new Request(`${ORIGIN}/api/join`, init);
    return onRequestPost({ env: { SURVEY_DB, GUARD, ...env }, request } as never) as unknown as Promise<Response>;
  };
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    // The form's own request goes to the function.
    if (url === "/api/join") return join(JSON.parse(init.body as string));
    asked.push(`${url} ${init.body}`);
    return verdict();
  });
  return { asked, join, limited, saved };
}

test("without both keys nobody is asked for a token", async (t) => {
  for (const env of [{}, { TURNSTILE_SITE_KEY: "x" }, { TURNSTILE_SECRET_KEY: "x" }]) {
    const { asked, join, saved } = site(t, env);
    assert.equal((await join(signup)).status, 201);
    assert.deepEqual([saved, asked], [["a@example.com"], []]);
  }
});

test("with both keys the form gets a token when asked, and the signup counts once", async (t) => {
  const { asked, limited, saved } = site(t, keys);
  const siteKeys: string[] = [];
  await sendSignup(signup, async (siteKey) => (siteKeys.push(siteKey), "token-1"));

  assert.deepEqual([siteKeys, saved, limited.length], [["site-key"], ["a@example.com"], 1]);
  assert.deepEqual(asked, [
    "https://challenges.cloudflare.com/turnstile/v0/siteverify secret=secret-key&response=token-1",
  ]);
});

test("a token that Turnstile refuses saves nothing, and the form says so", async (t) => {
  const refuse = () => Response.json({ success: false, "error-codes": ["invalid-input-response"] });
  const { join, saved } = site(t, keys, refuse);
  const response = await join({ ...signup, token: "made-up" });
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { error: "check", siteKey: "site-key" });
  await assert.rejects(sendSignup(signup, async () => "made-up"), /not saved/);
  await assert.rejects(sendSignup(signup, async () => { throw new Error("no widget"); }), /no widget/);
  assert.deepEqual(saved, []);
});

test("signing up works when Turnstile is down or doesn't know our key", async (t) => {
  t.mock.method(console, "error", () => {});
  for (const verdict of [
    () => { throw new TypeError("down"); },
    () => new Response("Bad gateway", { status: 502 }),
    () => Response.json({ success: false, "error-codes": ["invalid-input-secret"] }),
  ]) {
    const { join, saved } = site(t, keys, verdict);
    assert.equal((await join({ ...signup, token: "token-1" })).status, 201);
    assert.equal(saved.length, 1);
  }
});
