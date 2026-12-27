import assert from "node:assert/strict";
import test from "node:test";

import { onRequest } from "../functions/_middleware.ts";
import { reloadOnce } from "../src/lib/reloadOnce.ts";

const ORIGIN = "https://techimmigrants.com";
const SCRIPT = "/assets/main-abc123.js";
const SCRIPT_ETAG = '"script"';
const PAGE_ETAG = '"page"';

/** Answers like Cloudflare Pages: any path without a file gets the HTML page. */
function pages(request: Request) {
  const { pathname } = new URL(request.url);
  const found = pathname === SCRIPT;
  const etag = found ? SCRIPT_ETAG : PAGE_ETAG;
  if (request.headers.get("If-None-Match") === etag) return new Response(null, { status: 304 });
  return new Response(found ? "script" : `page ${pathname}`, {
    headers: {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Content-Type": found ? "application/javascript" : "text/html; charset=utf-8",
      ETag: etag,
    },
  });
}

function get(path: string, headers: Record<string, string> = {}) {
  const request = new Request(ORIGIN + path, { headers });
  const ASSETS = {
    fetch: async (input: string | URL, init?: RequestInit) => pages(new Request(input, init)),
  };
  const context = { env: { ASSETS }, next: async () => pages(request), request };
  return onRequest(context as never) as unknown as Promise<Response>;
}

test("a missing build file is a 404 that is never stored", async () => {
  for (const path of ["/assets/nope.js", "/assets/nope.css", "/assets/nope", "/assets/"]) {
    const response = await get(path);
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get("Cache-Control"), "no-store", path);
    assert.doesNotMatch(response.headers.get("Content-Type") ?? "", /html/, path);
  }
});

test("a stored copy of the page is not confirmed as a build file", async () => {
  const response = await get("/assets/nope.js", { "If-None-Match": PAGE_ETAG });
  assert.equal(response.status, 404);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
});

test("an existing build file is passed on unchanged", async () => {
  const response = await get(SCRIPT);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "script");
  assert.equal(response.headers.get("Cache-Control"), "public, max-age=0, must-revalidate");
  assert.equal(response.headers.get("Content-Type"), "application/javascript");
  assert.equal(response.headers.get("ETag"), SCRIPT_ETAG);

  assert.equal((await get(SCRIPT, { "If-None-Match": SCRIPT_ETAG })).status, 304);
});

test("a part of the film is passed on whole, so Safari can play it", async () => {
  const headers = { "Content-Range": "bytes 0-1/21388068", "Content-Type": "video/mp4" };
  const part = new Response("ab", { status: 206, headers });
  const request = new Request(`${ORIGIN}/home/intro-v10-1080p.mp4`, { headers: { Range: "bytes=0-1" } });

  const response = (await onRequest({ next: async () => part, request } as never)) as unknown as Response;
  assert.equal(response.status, 206);
  for (const [name, value] of Object.entries(headers)) assert.equal(response.headers.get(name), value);
  assert.equal(await response.text(), "ab");
});

test("page addresses still open the app", async () => {
  for (const [path, entry] of [
    ["/en/", "/en/"],
    ["/survey", "/en/"],
    ["/fa/join", "/fa/index.html"],
    ["/fa/lives", "/fa/index.html"],
  ]) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.equal(await response.text(), `page ${entry}`, path);
  }
});

test("a failed import reloads the page once per build", () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
  let reloads = 0;
  const fail = (build: string) => reloadOnce(build, () => storage, () => void reloads++);

  fail("main-old.js");
  fail("main-old.js");
  assert.equal(reloads, 1);

  // Two builds taking turns while a deploy goes live can't loop either.
  fail("main-new.js");
  fail("main-old.js");
  fail("main-new.js");
  assert.equal(reloads, 2);
});

test("a failed import never reloads when storage is blocked", () => {
  let reloads = 0;
  const blocked = () => {
    throw new Error("SecurityError");
  };
  reloadOnce("main-old.js", blocked, () => void reloads++);
  assert.equal(reloads, 0);
});
