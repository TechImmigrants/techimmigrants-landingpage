import assert from "node:assert/strict";
import test from "node:test";

import { MIN_GROUP, MIN_TOTAL, buildResults, share } from "../src/member-survey/results.ts";
import { MAX_ROLE_OTHER, countryCodes, isEmail, parseSubmission } from "../src/member-survey/schema.ts";
import { surveyContent } from "../src/member-survey/content.ts";
import { multiChoice, singleChoice } from "../src/member-survey/schema.ts";

const valid = { country: "FI", stage: "over_5", role: "product", experience: "over_10" };

test("accepts the four required answers on their own", () => {
  const result = parseSubmission(valid);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.answers.help, []);
    assert.equal(result.answers.workplace, null);
  }
});

test("rejects missing, unknown and malformed answers by field", () => {
  const field = (input: unknown) => {
    const result = parseSubmission(input);
    return result.ok === false ? result.field : null;
  };
  assert.equal(field(null), "body");
  assert.equal(field({ ...valid, country: "ZZ" }), "country");
  assert.equal(field({ ...valid, role: undefined }), "role");
  assert.equal(field({ ...valid, workplace: "moon" }), "workplace");
  assert.equal(field({ ...valid, channels: "telegram" }), "channels");
  assert.equal(field({ ...valid, help: ["cv", "jobs", "meetups", "workshops"] }), "help");
});

test("keeps a written role only with \"Something else\", and never insists on one", () => {
  const written = (input: object) => {
    const result = parseSubmission({ ...valid, ...input });
    return result.ok ? result.answers.roleOther : result.field;
  };
  assert.equal(written({ role: "other", roleOther: " Data\n teacher " }), "Data teacher");
  assert.equal(written({ role: "other", roleOther: "x".repeat(500) })?.length, MAX_ROLE_OTHER);
  assert.equal(written({ role: "other", roleOther: "   " }), null);
  assert.equal(written({ role: "other" }), null);
  assert.equal(written({ role: "product", roleOther: "Teacher" }), null);
  assert.equal(written({ role: "other", roleOther: ["Teacher"] }), "roleOther");
});

test("leaves out an email address, because the form doesn't ask for one", () => {
  const sent = { ...valid, email: "a@example.com", consent: true, city: "Oulu" };
  assert.deepEqual(parseSubmission(sent), parseSubmission(valid));
});

test("an email address can't hide characters that nobody sees", () => {
  for (const email of ["a@example.com", "a.b+c@mail.example.co.uk", "سارا@example.com"]) {
    assert.equal(isEmail(email), true, email);
  }
  for (const hidden of ["\0", "\x7f", "\u200e", "\u200f", "\u202e", "\u200b", "\ufeff"]) {
    for (const email of [`a${hidden}@example.com`, `a@exam${hidden}ple.com`, `a@example.co${hidden}m`]) {
      assert.equal(isEmail(email), false, JSON.stringify(email));
    }
  }
});

test("publishes no breakdown until enough members have answered", () => {
  const results = buildResults(MIN_TOTAL - 1, { country: MIN_TOTAL - 1 }, [
    { field: "country", id: "DE", count: MIN_TOTAL - 1 },
  ]);
  assert.equal(results.ready, false);
  assert.deepEqual(results.breakdowns, {});
});

test("hides small groups and rounds the rest down", () => {
  const { breakdowns } = buildResults(63, { country: 63 }, [
    { field: "country", id: "NZ", count: MIN_GROUP - 1 },
    { field: "country", id: "FI", count: 13 },
    { field: "country", id: "DE", count: 41 },
  ]);
  assert.deepEqual(breakdowns.country, {
    answered: 60,
    groups: [{ id: "DE", count: 40 }, { id: "FI", count: 10 }],
  });
});

test("shares are whole percentages and never exceed 100", () => {
  assert.equal(share(40, 60), 67);
  assert.equal(share(5, 0), 0);
  assert.equal(share(70, 60), 100);
});

test("every stored option has a label in both languages", () => {
  for (const locale of ["en", "fa"] as const) {
    const { questions } = surveyContent[locale];
    for (const [field, ids] of Object.entries({ ...singleChoice, ...multiChoice })) {
      const { options } = questions[field as keyof typeof questions] as {
        options: Record<string, string>;
      };
      assert.deepEqual(Object.keys(options).sort(), [...ids].sort(), `${locale}.${field}`);
    }
  }
});

test("country codes are unique and have a readable name", () => {
  assert.equal(new Set(countryCodes).size, countryCodes.length);
  const names = new Intl.DisplayNames(["en"], { type: "region" });
  for (const code of countryCodes) assert.notEqual(names.of(code), code);
});

test("a form opened before the equipment questions were removed still saves", () => {
  const result = parseSubmission({ ...valid, equipment: "self", gear: ["webcam"] });
  assert.equal(result.ok, true);
  if (result.ok) assert.deepEqual([("equipment" in result.answers), ("gear" in result.answers)], [false, false]);
});

test("the survey promises nothing by email, because it doesn't ask for one", () => {
  for (const text of [surveyContent.en, surveyContent.fa]) {
    assert.doesNotMatch(JSON.stringify(text), /e-?mail|ایمیل/i);
  }
});
