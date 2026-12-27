import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { onRequestPost as guest } from "../functions/api/guest.ts";
import { onRequestPost as partner } from "../functions/api/partner.ts";
import helper from "../workers/site-helper/index.ts";
import { limiters } from "./support/limiters.ts";
import { readMail } from "./support/mail.ts";

const ORIGIN = "https://techimmigrants.com";
const forms = {
  guest: { handler: guest, body: { email: "a@example.com", role: "Developer", topic: "ویزا" } },
  partner: { handler: partner, body: { email: "a@example.com", kinds: ["live"], company: "شرکت نمونه" } },
};

/** The site with a real database and the site-helper worker. `mail.down` makes that many emails fail. */
function site() {
  const sqlite = new DatabaseSync(":memory:");
  for (const name of ["0005_guest_requests", "0007_partner_requests"]) {
    sqlite.exec(readFileSync(new URL(`../migrations/${name}.sql`, import.meta.url), "utf8"));
  }
  const SURVEY_DB = {
    prepare: (sql: string) => ({
      bind: (...values: (string | number | null)[]) => ({
        run: async () => {
          const { changes, lastInsertRowid } = sqlite.prepare(sql).run(...values);
          return { meta: { changes, last_row_id: lastInsertRowid } };
        },
        first: async () => sqlite.prepare(sql).get(...values),
      }),
    }),
  };
  const mail = { subjects: [] as string[], replyTo: "", down: 0 };
  const { JOIN, REQUEST, SYNC } = limiters();
  const EMAIL = {
    send: async ({ raw }: { raw: string }) => {
      if (mail.down-- > 0) throw new Error("E_DELIVERY_FAILED");
      const { subject, headers } = readMail(raw);
      mail.subjects.push(subject);
      mail.replyTo = headers["Reply-To"];
    },
  };
  const worker = { JOIN, REQUEST, SYNC, EMAIL, NOTIFY_TO: "sahar@example.com" };
  const GUARD = { fetch: (url: string, init: RequestInit) => helper.fetch(new Request(url, init), worker as never) };

  /** Sends one request, by default each from a network of its own. */
  async function send(form: keyof typeof forms, name: string, ip = name) {
    const { handler, body } = forms[form];
    const request = new Request(`${ORIGIN}/api/${form}`, {
      method: "POST",
      headers: { Origin: ORIGIN, "CF-Connecting-IP": ip },
      body: JSON.stringify({ ...body, name, locale: "fa", website: "" }),
    });
    const background: Promise<unknown>[] = [];
    const waitUntil = (work: Promise<unknown>) => background.push(work);
    const response = await handler({ env: { SURVEY_DB, GUARD }, request, waitUntil } as never);
    await Promise.all(background);
    return (response as unknown as Response).status;
  }
  const saved = (form: string) => sqlite.prepare(`select id from ${form}_requests`).all().length;
  return { mail, send, saved };
}

for (const [form, waiting] of [
  ["guest", "درخواست‌های مهمونی لایو بیشتری منتظرن"],
  ["partner", "درخواست‌های همکاری بیشتری منتظرن"],
] as const) {
  test(`${form}: after 20 emails in a day, one more says that others are waiting`, async (t) => {
    t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-27T10:00:00Z") });
    const { mail, send, saved } = site();
    for (let n = 1; n <= 25; n++) assert.equal(await send(form, `p${n}`), 201);

    assert.equal(saved(form), 25);
    assert.equal(mail.subjects.length, 21);
    assert.deepEqual(mail.subjects.filter((subject) => subject === waiting), [waiting]);
    assert.equal(mail.subjects[20], waiting);
    assert.equal(mail.replyTo, "sahar@techimmigrants.com");

    // The next day starts again.
    t.mock.timers.setTime(Date.parse("2026-12-28T10:00:00Z"));
    await send(form, "tomorrow");
    assert.notEqual(mail.subjects[21], waiting);
    assert.equal(mail.subjects.length, 22);
  });

  test(`${form}: one network can send three requests a minute, and others aren't held up`, async () => {
    const { send, saved } = site();
    for (let n = 0; n < 3; n++) assert.equal(await send(form, `p${n}`, "192.0.2.1"), 201);
    assert.equal(await send(form, "p4", "192.0.2.1"), 429);
    assert.equal(await send(form, "p5", "192.0.2.2"), 201);
    assert.equal(saved(form), 4);
  });
}

test("requests that arrive together get one email about the others too", async () => {
  const { mail, send } = site();
  await Promise.all(Array.from({ length: 30 }, (_, n) => send("guest", `p${n}`)));
  assert.equal(mail.subjects.length, 21);
  assert.equal(mail.subjects.filter((subject) => subject.includes("منتظرن")).length, 1);
});

test("the email about the others is tried again when it fails", async () => {
  const { mail, send } = site();
  for (let n = 1; n <= 20; n++) await send("guest", `p${n}`);
  mail.down = 1;
  await send("guest", "p21");
  assert.match(mail.subjects[20], /منتظرن/);
});
