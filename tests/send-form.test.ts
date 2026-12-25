import assert from "node:assert/strict";
import test from "node:test";

import { guestContent } from "../src/guest/content.ts";
import { joinContent } from "../src/join/content.ts";
import { sendFailure, sendForm } from "../src/lib/sendForm.ts";
import { surveyContent } from "../src/member-survey/content.ts";

const failureOf = (sending: Promise<void>) => sending.then(() => null, sendFailure);

test("a refusal means not saved, and silence means we can't tell", async (t) => {
  const mock = (answer: () => Promise<Response>) => t.mock.method(globalThis, "fetch", answer);

  mock(async () => new Response("{}", { status: 201 }));
  assert.equal(await failureOf(sendForm("/api/join", {})), null);
  for (const status of [200, 400, 429, 503]) {
    mock(async () => new Response("{}", { status }));
    assert.equal(await failureOf(sendForm("/api/join", {})), "failed", String(status));
  }

  mock(async () => Promise.reject(new DOMException("timed out", "TimeoutError")));
  assert.equal(await failureOf(sendForm("/api/join", {})), "unanswered");
  mock(async () => Promise.reject(new TypeError("Failed to fetch")));
  assert.equal(await failureOf(sendForm("/api/join", {})), "unanswered");
});

test("every form has its own words for both cases, in both languages", () => {
  for (const content of [joinContent, guestContent, surveyContent]) {
    for (const { errors } of [content.en, content.fa]) {
      assert.ok(errors.failed && errors.unanswered);
      assert.notEqual(errors.failed, errors.unanswered);
    }
  }
});
