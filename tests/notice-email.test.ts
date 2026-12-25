import assert from "node:assert/strict";
import test from "node:test";

import { rawEmail } from "../workers/site-helper/mime.ts";
import { readMail } from "./support/mail.ts";

const mail = {
  from: { email: "site@techimmigrants.com", name: "سایت تک ایمیگرنتس" },
  to: "sahar@techimmigrants.com",
  replyTo: "someone@example.com",
  subject: "درخواست همکاری: یک شرکت با اسمی خیلی طولانی که در یک خط جا نمی‌شود 🎉",
  text: "سلام\nاین متن است.",
  html: "<div>سلام</div>",
};

test("an email in Persian arrives whole, in lines of allowed length", () => {
  const raw = rawEmail({ ...mail, text: mail.text.repeat(50) });
  const { headers, words, subject, text, html } = readMail(raw);
  assert.deepEqual([subject, text, html], [mail.subject, mail.text.repeat(50), mail.html]);
  assert.deepEqual([headers.To, headers["Reply-To"]], [mail.to, mail.replyTo]);
  assert.match(headers.From, /<site@techimmigrants\.com>$/);
  assert.match(headers["Message-ID"], /^<[\w-]+@techimmigrants\.com>$/);
  assert.ok(words.length > 1 && words.every(([word]) => word.length <= 75));
  assert.ok(raw.split("\r\n").every((line) => line.length <= 100));
});

test("what someone types in a form can't add a header", () => {
  const typed = "x\r\nBcc: b@example.com";
  const { headers } = readMail(rawEmail({ ...mail, replyTo: typed, subject: typed }));
  assert.equal(headers.Bcc, undefined);
});
