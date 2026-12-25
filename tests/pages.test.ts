import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

import { pageHead, sitemap } from "../functions/_shared/head.ts";
import { onRequest } from "../functions/_middleware.ts";
import { parseBlogPost } from "../src/lib/blogPosts.ts";
import { guestTotals } from "../src/lives/content.ts";
import { inPersian } from "../src/lives/format.ts";
import { countries, fields } from "../src/lives/guests.ts";
import { resolveAppLocale } from "../src/routing/appLocale.ts";
import { notFoundTitle, pages } from "../src/routing/pages.ts";
import { redirectFor } from "../src/routing/redirects.ts";

const SITE = "https://techimmigrants.com";
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const entries = { en: read("index.html"), fa: read("fa/index.html") };

/** Answers like Cloudflare Pages: any address without a file gets a homepage. */
function serve(path: string) {
  const { pathname } = new URL(path, SITE);
  if (pathname === "/robots.txt") return new Response("User-agent: *");
  if (pathname === "/api/nothing") return new Response("{}", { headers: { "Content-Type": "application/json" } });
  return new Response(pathname.startsWith("/fa/") ? entries.fa : entries.en, {
    headers: { "Content-Type": "text/html; charset=utf-8", ETag: '"entry"' },
  });
}

async function visit(path: string) {
  const ASSETS = { fetch: async (input: string | URL) => serve(String(input)) };
  const request = new Request(SITE + path);
  const context = { request, next: async () => serve(path), env: { ASSETS } };
  return (await onRequest(context as never)) as unknown as Response;
}

const routes = (file: string, base: string) =>
  [...read(file).matchAll(/<Route\s+path="([^"*]+)"/g)].map(([, path]) => (base + path).replace(/\/$/, ""));

test("the list and the routes have the same pages", () => {
  const all = [...routes("src/PersianRoutes.tsx", "/fa"), ...routes("src/english/EnglishRoutes.tsx", "")];
  const listed = Object.keys(pages).map((key) => key.replace(/^\/fa\/blog\/.+/, "/fa/blog/:slug"));

  assert.deepEqual([...new Set(listed)].sort(), all.sort());
});

test("every article is listed with its own title and summary", () => {
  const files = readdirSync(new URL("../blog", import.meta.url)).filter((name) => /^\d.*\.md$/.test(name));
  const articles = files.map((name) => parseBlogPost(read(`blog/${name}`)));

  assert.deepEqual(
    Object.keys(pages).filter((key) => key.startsWith("/fa/blog/")).sort(),
    articles.map(({ slug }) => `/fa/blog/${slug}`).sort(),
  );
  for (const { slug, title, excerpt } of articles) {
    const page = pages[`/fa/blog/${slug}`];
    assert.deepEqual([page.title, page.description], [`${title} | تک ایمیگرنتس`, excerpt]);
  }
});

test("pages have their own title, and translations point at each other", () => {
  const titles = Object.values(pages).map(({ title }) => title);
  assert.equal(new Set(titles).size, titles.length);

  for (const [key, { locale, description, translation }] of Object.entries(pages)) {
    assert.equal(key, key.toLowerCase());
    assert.equal(locale, resolveAppLocale(key), key);
    assert.ok(description.length > 20, key);
    if (!translation) continue;
    assert.equal(pages[translation].translation, key);
    assert.notEqual(pages[translation].locale, locale);
  }
});

test("the guest numbers on the share card are true", () => {
  assert.equal(
    pages["/fa/lives"].shareTitle,
    `${inPersian(guestTotals.guests)} مهمون از ${inPersian(guestTotals.countries)} کشور`,
  );
});

test("the HTML entries already have the head of their homepage", () => {
  assert.ok(entries.en.includes(pageHead("/en")));
  assert.ok(entries.fa.includes(pageHead("/fa")));
});

test("a shared link shows its own page without running the app", async () => {
  for (const [key, page] of Object.entries(pages)) {
    const response = await visit(key);
    const html = await response.text();

    assert.equal(response.status, 200, key);
    assert.equal(response.headers.get("ETag"), null, key);
    assert.ok(html.includes(`<title>${page.title}</title>`), key);
    assert.equal(html.match(/<title>/g)?.length, 1, key);
    assert.equal(html.match(/rel="canonical"/g)?.length, 1, key);
    assert.equal(html.includes('content="noindex"'), Boolean(page.unlisted), key);
    assert.match(html, new RegExp(`<html lang="${page.locale}"`), key);
  }
  const lives = await (await visit("/fa/lives/?country=NL")).text();
  assert.match(lives, /<link rel="canonical" href="https:\/\/techimmigrants\.com\/fa\/lives" \/>/);
  assert.match(lives, /property="og:title" content="۱۸۸ مهمون از ۲۱ کشور"/);
});

test("an unknown address is the not-found page with status 404", async () => {
  for (const path of ["/xyz", "/en/xyz", "/fa/xyz", "/fa/blog/nope", "/blog/nope", "/fa//join", "/joined"]) {
    const response = await visit(path);
    const html = await response.text();

    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get("Cache-Control"), "no-store", path);
    assert.ok(html.includes(`<title>${notFoundTitle[resolveAppLocale(path)]}</title>`), path);
    assert.match(html, /name="robots" content="noindex"/, path);
    assert.doesNotMatch(html, /canonical|og:title/, path);
  }
});

test("missing files and API addresses are a 404, existing ones pass", async () => {
  for (const path of ["/home/nope.jpg", "/lives/nope.webp", "/fa/robots.txt", "/assets/", "/api/nope"]) {
    const response = await visit(path);
    assert.equal(response.status, 404, path);
    assert.doesNotMatch(response.headers.get("Content-Type") ?? "", /html/, path);
  }
  assert.equal((await visit("/robots.txt")).status, 200);
  assert.equal((await visit("/api/nothing")).status, 200);
});

test("the sitemap lists what search engines may show", async () => {
  const response = await visit("/sitemap.xml");
  assert.match(response.headers.get("Content-Type") ?? "", /xml/);

  const listed = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  assert.ok(listed.includes(`${SITE}/fa/`) && listed.includes(`${SITE}/survey`));
  assert.ok(!listed.some((url) => /checklist|workshops/.test(url)));
  assert.equal(listed.length, Object.values(pages).filter(({ unlisted }) => !unlisted).length);
  assert.equal(sitemap().match(/<url>/g)?.length, listed.length);
  assert.match(read("public/robots.txt"), /^Sitemap: https:\/\/techimmigrants\.com\/sitemap\.xml$/m);
});

test("moved and wrong-language addresses lead to a real page", () => {
  const expected: Record<string, string> = {
    "/": "/fa/",
    "/audience": "/en/partners",
    "/en/audience": "/en/partners",
    "/fa/audience": "/fa/partners",
    "/partners": "/en/partners",
    "/blog": "/fa/resources",
    "/fa/blog/": "/fa/resources",
    "/en/projects": "/fa/resources",
    "/mentors": "/fa/community",
    "/fa/interviews": "/fa/lives",
    "/en/lives": "/fa/lives",
    "/en/survey": "/survey",
    "/fa/workshops/resume": "/fa/workshops",
    "/en/workshops/resume/": "/fa/workshops",
    "/blog/9-interview-answers-recruiters-expect": "/fa/blog/9-interview-answers-recruiters-expect",
    "/Join": "/fa/join",
    "/FA/Lives": "/fa/lives",
  };
  for (const [from, to] of Object.entries(expected)) assert.equal(redirectFor(from), to, from);
});

test("no redirect leads to another redirect", () => {
  for (const path of ["/", "/blog", "/interviews", "/mentors", "/projects", "/audience", "/JOIN", "/en/lives"]) {
    const { pathname } = new URL(redirectFor(path) as string, SITE);
    assert.equal(redirectFor(pathname), undefined, path);
  }
});

test("the filters of the old interviews page still work on the lives page", () => {
  const filters = (search: string) => redirectFor("/fa/interviews", search);

  assert.equal(filters("?country=Germany&role=Backend"), "/fa/lives?country=DE&field=backend");
  assert.equal(filters("?role=DevOps%20%2F%20SRE&time=3months"), "/fa/lives?field=devops_cloud_sre");
  assert.equal(filters("?country=Mars&role=Student&utm_source=x"), "/fa/lives?utm_source=x");
  assert.equal(filters(""), "/fa/lives");
  assert.equal(redirectFor("/lives", "?country=NL"), "/fa/lives?country=NL");

  const interviews = JSON.parse(read("src/data/interviews.json")) as Record<string, string | null>[];
  for (const { country, role } of interviews) {
    const query = new URL(filters(`?country=${country}&role=${encodeURIComponent(role ?? "")}`) as string, SITE).searchParams;
    if (country) assert.ok((query.get("country") ?? "") in countries, country);
    if (role && role !== "Student") assert.ok((query.get("field") ?? "") in fields, role);
  }
});
