import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { joinContent } from "../src/join/content.ts";
import { checklistPath, sections, sources } from "../src/resume-checklist/content.ts";

test("new Persian members get a link to a checklist page that exists", () => {
  const routes = readFileSync(new URL("../src/PersianRoutes.tsx", import.meta.url), "utf8");

  assert.equal(joinContent.fa.gift?.href, checklistPath);
  assert.ok(routes.includes(`path="${checklistPath.replace("/fa", "")}"`));
  // The checklist is only in Persian, so the English page must not promise it.
  assert.equal(joinContent.en.gift, undefined);
});

test("the checklist has no repeated items and links to the moment in each video", () => {
  const items = sections.flatMap((section) => section.items);
  assert.equal(new Set(items).size, items.length);

  for (const { href } of sources.people.flatMap((person) => person.links)) {
    assert.match(href, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}&t=\d+s$/);
  }
});
