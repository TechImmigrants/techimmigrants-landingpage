import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  communityDescription,
  communityStats,
  communityYears,
  persianCommunityStats,
} from "../src/content/communityData.ts";
import { statsMonth, statsYearMonth } from "../src/english/reportingPeriod.ts";

const source = (path: string) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the community turns a year older in November, not on New Year's Day", () => {
  assert.equal(communityYears(new Date("2026-12-31T23:00:00Z")), 6);
  assert.equal(communityYears(new Date("2027-01-01T00:00:00Z")), 6);
  assert.equal(communityYears(new Date("2027-11-03T00:00:00Z")), 6);
  assert.equal(communityYears(new Date("2027-11-04T00:00:00Z")), 7);
});

test("figures carry the month they were counted", () => {
  assert.equal(statsMonth, "December 2026");
  assert.equal(statsYearMonth, "2026-12");
});

test("the static English page repeats the current community description", () => {
  const html = source("index.html");
  assert.equal(html.split(communityDescription).length - 1, 2);
});

test("Persian and English show the same total", () => {
  const persianDigits = persianCommunityStats.crossPlatformReach.replace(/[۰-۹]/g, (digit) =>
    String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)),
  );
  assert.equal(parseInt(persianDigits, 10), parseInt(communityStats.crossPlatformReach, 10));
});

test("the static Persian page repeats the current Persian total", () => {
  const html = source("fa/index.html");
  const total = `حدود ${persianCommunityStats.crossPlatformReach} دنبال‌کننده`;
  assert.equal(html.split(total).length - 1, 2);
});

test("the Persian community page shows every figure the English homepage does", () => {
  const figures = (path: string) =>
    [...source(path).matchAll(/value: communityStats\.(\w+)/g)].map(([, name]) => name);

  const english = figures("src/english/content/metrics.ts");
  assert.ok(english.length > 0);
  assert.deepEqual(
    figures("src/components/landing/persianInstitutionalContent.ts"),
    english,
  );
  assert.match(source("src/pages/Community.tsx"), /<PersianImpact \/>/);
});

test("no placeholder people or links are published", () => {
  for (const path of ["mentors", "testimonials", "resources"]) {
    assert.doesNotMatch(
      source(`src/data/${path}.ts`),
      /pravatar|dQw4w9WgXcQ|example\d?\b/,
      path,
    );
  }
});
