import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { communityFooterContent } from "../src/components/community-footer/communityFooterContent.ts";
import { partnersContent, partnersPath } from "../src/partners/content.ts";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("companies can reach the partners page from every page, in their language", () => {
  assert.equal(communityFooterContent.en.partners.href, partnersPath.en);
  assert.equal(communityFooterContent.fa.partners.href, partnersPath.fa);
  assert.match(source("src/components/community-footer/CommunityFooter.tsx"), /href={content\.partners\.href}/);
  assert.match(source("src/components/landing/DonationSection.tsx"), /<Link to="\/partners">/);
  assert.match(source("src/english/EnglishRoutes.tsx"), /path="\/en\/partners"[^]*?<PartnersPage locale="en"/);
  assert.match(source("src/PersianRoutes.tsx"), /path="\/partners"[^]*?<PartnersPage locale="fa"/);
});

test("both languages offer partners the same things", () => {
  const { en, fa } = partnersContent;
  assert.equal(fa.ideas.items.length, en.ideas.items.length);
  assert.equal(fa.principles.items.length, en.principles.items.length);
  assert.equal(fa.reach.facts.length, en.reach.facts.length);
  assert.deepEqual(Object.keys(fa.survey.charts), Object.keys(en.survey.charts));
});
