import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

import { onRequest } from "../functions/_middleware.ts";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

async function get(path: string, answer = () => new Response("file", { headers: { "Content-Type": "text/css" } })) {
  const request = new Request(`https://techimmigrants.com${path}`);
  const ASSETS = {
    fetch: async (_: unknown, init?: RequestInit) =>
      init?.method === "HEAD" ? answer() : new Response("page", { headers: { "Content-Type": "text/html" } }),
  };
  const context = { env: { ASSETS }, next: async () => answer(), request };
  return (await onRequest(context as never)) as unknown as Response;
}

test("every kind of answer tells browsers what a page may do", async () => {
  const json = () => Response.json({ ok: true }, { status: 201 });
  const answers = {
    page: [await get("/fa/lives"), 200],
    "not found": [await get("/fa/nope"), 404],
    redirect: [await get("/join"), 302],
    file: [await get("/assets/main.css"), 200],
    "missing file": [await get("/assets/nope.js", () => new Response("", { headers: { "Content-Type": "text/html" } })), 404],
    "unchanged file": [await get("/robots.txt", () => new Response(null, { status: 304 })), 304],
    sitemap: [await get("/sitemap.xml"), 200],
    api: [await get("/api/join", json), 201],
  } as const;

  for (const [name, [response, status]] of Object.entries(answers)) {
    assert.equal(response.status, status, name);
    const header = (key: string) => response.headers.get(key);
    assert.equal(header("X-Frame-Options"), "SAMEORIGIN", name);
    assert.equal(header("X-Content-Type-Options"), "nosniff", name);
    assert.equal(header("Referrer-Policy"), "strict-origin-when-cross-origin", name);
    // Only this address, and nothing that can't be taken back.
    assert.match(header("Strict-Transport-Security") ?? "", /^max-age=\d+$/, name);
    const policy = header("Content-Security-Policy") ?? "";
    assert.match(policy, /frame-ancestors 'self'/, name);
    assert.doesNotMatch(policy.match(/script-src[^;]*/)![0], /unsafe-inline|unsafe-eval|\*/, name);
  }
});

test("the policy allows what the two HTML entries load", async () => {
  const policy = (await get("/en/")).headers.get("Content-Security-Policy")!;
  for (const entry of ["index.html", "fa/index.html"]) {
    const html = source(entry);
    for (const [, code] of html.matchAll(/\son\w+="([^"]*)"/g)) {
      const hash = createHash("sha256").update(code).digest("base64");
      assert.ok(policy.includes(`'unsafe-hashes' 'sha256-${hash}'`), code);
    }
    for (const [, origin] of html.matchAll(/<link\s+rel="(?:stylesheet|preconnect)"[^>]*href="(https:\/\/[^/"]+)/g)) {
      assert.ok(policy.includes(origin), origin);
    }
    // Browsers would refuse a script written into the page.
    for (const [tag] of html.matchAll(/<script[^>]*>/g)) assert.match(tag, /src=|ld\+json/, tag);
  }
});

test("the dev server is only open to this computer", () => {
  assert.match(source("vite.config.ts"), /server: {[^}]*host: "localhost"/);
});
