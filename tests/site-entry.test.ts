import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { onRequest } from "../functions/_middleware.ts";
import { englishSiteUrl, persianSiteUrl } from "../src/content/communityData.ts";
import { homeNavigation } from "../src/english/content/navigation.ts";
import { guestPath } from "../src/guest/content.ts";
import { joinPath } from "../src/join/content.ts";
import { partnersPath } from "../src/partners/content.ts";

const projectFile = (path: string) => new URL(`../${path}`, import.meta.url);

test("the English HTML entry describes the English homepage", () => {
  const html = readFileSync(projectFile("index.html"), "utf8");

  assert.match(html, /<html lang="en" dir="ltr">/);
  assert.match(html, /<meta name="theme-color" content="#0b2942"/);
  assert.doesNotMatch(html, /Sahar Pakseresht|"founder"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/techimmigrants\.com\/en\/"/);
  assert.match(html, /hreflang="fa" href="https:\/\/techimmigrants\.com\/fa\/"/);
  assert.match(html, /https:\/\/www\.instagram\.com\/techimmigrant/);
  assert.doesNotMatch(html, /instagram\.com\/techimmigrants/);
});

test("the Persian HTML entry preserves Persian language metadata", () => {
  const entry = projectFile("fa/index.html");
  assert.equal(existsSync(entry), true, "fa/index.html should exist");

  if (!existsSync(entry)) return;
  const html = readFileSync(entry, "utf8");

  assert.match(html, /<html lang="fa" dir="rtl">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/techimmigrants\.com\/fa\/"/);
  assert.match(html, /https:\/\/www\.instagram\.com\/techimmigrant/);
  assert.doesNotMatch(html, /instagram\.com\/techimmigrants/);
});

test("both HTML entries name the same address for each language", () => {
  const alternates = (path: string) =>
    [...readFileSync(projectFile(path), "utf8").matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(
      ([, language, href]) => [language, href],
    );
  const expected = [
    ["en", `https://techimmigrants.com${englishSiteUrl}`],
    ["fa", `https://techimmigrants.com${persianSiteUrl}`],
    ["x-default", `https://techimmigrants.com${persianSiteUrl}`],
  ];

  assert.deepEqual(alternates("index.html"), expected);
  assert.deepEqual(alternates("fa/index.html"), expected);
});

test("short addresses open the right page and nothing else redirects", async () => {
  const visit = async (path: string) => {
    const page = async () => new Response("page");
    const request = new Request(`https://techimmigrants.com${path}`);
    const context = { request, next: page, env: { ASSETS: { fetch: page } } };
    const response = (await onRequest(context as never)) as unknown as Response;
    return [response.status, response.headers.get("Location")];
  };

  assert.deepEqual(await visit("/"), [302, "/fa/"]);
  assert.deepEqual(await visit("/?utm_source=video"), [302, "/fa/?utm_source=video"]);
  assert.deepEqual(await visit("/join"), [302, "/fa/join"]);
  assert.deepEqual(await visit("/join/"), [302, "/fa/join"]);
  assert.deepEqual(await visit("/join?utm_source=video"), [302, "/fa/join?utm_source=video"]);
  assert.deepEqual(await visit("/lives"), [302, "/fa/lives"]);
  assert.deepEqual(await visit("/lives/?country=NL"), [302, "/fa/lives?country=NL"]);
  for (const path of ["/partners", "/partners/", "/audience"]) {
    assert.deepEqual(await visit(path), [302, "/en/partners"], path);
  }
  assert.deepEqual(await visit("/guest"), [302, "/fa/guest"]);
  assert.deepEqual(await visit("/guest/?utm_source=video"), [302, "/fa/guest?utm_source=video"]);
  for (const path of [
    "/interviews", "/blog", "/blog/some-post", "/resources", "/projects", "/community", "/mentors",
    "/workshops", "/workshops/resume", "/resume-checklist",
  ]) {
    assert.deepEqual(await visit(path), [302, `/fa${path}`], path);
  }
  for (const path of [
    guestPath.fa, guestPath.en, "/guests", "/api/guest",
    persianSiteUrl, englishSiteUrl, "/en", joinPath.fa, joinPath.en,
    "/fa/blog", "/fa/lives", "/fa/workshops", "/survey", partnersPath.en, partnersPath.fa, "/joined", "/blogs", "/api/join", "/favicon.ico",
  ]) {
    assert.deepEqual(await visit(path), [200, null], path);
  }
});

test("the English homepage has its own address and English pages link back to it", () => {
  const routes = readFileSync(projectFile("src/english/EnglishRoutes.tsx"), "utf8");

  assert.match(routes, /path="\/en" element={<EnglishHomePage \/>}/);
  assert.ok(homeNavigation.every(({ href }) => href.startsWith(englishSiteUrl)));
  assert.ok(homeNavigation.some(({ href }) => href === joinPath.en));
  const memberPage = readFileSync(projectFile("src/components/MemberPage.tsx"), "utf8");
  assert.match(memberPage, /brand={{ href: siteLinks\.english,/);
});

test("every page in the Persian menu exists", () => {
  const menu = readFileSync(projectFile("src/components/landing/persianInstitutionalContent.ts"), "utf8");
  const routes = readFileSync(projectFile("src/PersianRoutes.tsx"), "utf8");
  const pages = [...menu.matchAll(/label: "[^"]+", href: "\/fa(\/[^"]+)"/g)].map(([, path]) => path);

  for (const page of ["/lives", "/guest", "/join"]) assert.ok(pages.includes(page), page);
  for (const page of pages) assert.ok(routes.includes(`path="${page}"`), page);
});

test("Cloudflare serves nested Persian addresses from the Persian entry", () => {
  const redirects = readFileSync(projectFile("_redirects"), "utf8");

  assert.match(redirects, /^\/fa\/\*\s+\/fa\/index\.html\s+200$/m);
});
