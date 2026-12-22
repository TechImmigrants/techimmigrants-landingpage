// GET  /api/member-survey  → rounded totals only, never individual answers.
// POST /api/member-survey  → stores one set of answers.
//
// Needs a D1 binding named SURVEY_DB (see README, "Member survey").

import { parseSubmission } from "../../src/member-survey/schema";
import {
  buildResults,
  type CountRow,
  type ResultField,
} from "../../src/member-survey/results";

interface Env {
  SURVEY_DB?: D1Database;
}

const MAX_BODY = 4096;
const singleFields = ["country", "stage", "role", "experience", "workplace", "equipment"] as const;
const listFields = ["gear", "help", "channels"] as const;

const json = (body: unknown, status = 200, cache = "no-store") =>
  Response.json(body, { status, headers: { "Cache-Control": cache } });

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.SURVEY_DB) return json({ error: "unavailable" }, 503);

  const counts = [
    ...singleFields.map(
      (f) => `select '${f}' as field, ${f} as id, count(*) as count
              from survey_responses where ${f} is not null group by ${f}`,
    ),
    ...listFields.map(
      (f) => `select '${f}' as field, item.value as id, count(*) as count
              from survey_responses, json_each(survey_responses.${f}) as item group by item.value`,
    ),
  ];
  const answered = [
    ...singleFields.map((f) => `count(${f}) as ${f}`),
    ...listFields.map((f) => `coalesce(sum(json_array_length(${f}) > 0), 0) as ${f}`),
  ];

  try {
    const [totals, ...rows] = await env.SURVEY_DB.batch<Record<string, unknown>>([
      env.SURVEY_DB.prepare(
        `select count(*) as total, ${answered.join(", ")} from survey_responses`,
      ),
      ...counts.map((sql) => env.SURVEY_DB!.prepare(sql)),
    ]);
    const { total, ...answeredBy } = totals.results[0] as Record<string, number>;
    return json(
      buildResults(
        total,
        answeredBy as Partial<Record<ResultField, number>>,
        rows.flatMap((result) => result.results) as unknown as CountRow[],
      ),
      200,
      "public, max-age=300",
    );
  } catch (error) {
    console.error("member-survey read failed", error);
    return json({ error: "unavailable" }, 503);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ env, request }) => {
  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    return json({ error: "forbidden" }, 403);
  }
  if (!env.SURVEY_DB) return json({ error: "unavailable" }, 503);

  const text = await request.text();
  if (text.length > MAX_BODY) return json({ error: "invalid", field: "body" }, 413);

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: "invalid", field: "body" }, 400);
  }

  const parsed = parseSubmission(body);
  if (parsed.ok === false) return json({ error: "invalid", field: parsed.field }, 400);

  // Hidden field that people never see. Bots fill it in; accept and discard.
  if (body.website) return json({ ok: true }, 201);

  const { answers, contact } = parsed;
  const locale = body.locale === "en" ? "en" : "fa";
  const today = new Date().toISOString().slice(0, 10);

  const statements = [
    env.SURVEY_DB.prepare(
      `insert into survey_responses
         (id, answered_on, locale, country, stage, role, experience,
          workplace, equipment, gear, help, channels)
       values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      crypto.randomUUID(), today, locale,
      answers.country, answers.stage, answers.role, answers.experience,
      answers.workplace, answers.equipment,
      JSON.stringify(answers.gear), JSON.stringify(answers.help), JSON.stringify(answers.channels),
    ),
  ];
  if (contact) {
    // An address that is already stored is left alone, so nobody can overwrite
    // someone else's details or find out whether an address is on the list.
    statements.push(
      env.SURVEY_DB.prepare(
        `insert into survey_contacts (email, city, country, role, help, locale, consented_on)
         values (?, ?, ?, ?, ?, ?, ?) on conflict (email) do nothing`,
      ).bind(
        contact.email, contact.city, answers.country, answers.role,
        JSON.stringify(answers.help), locale, today,
      ),
    );
  }

  try {
    await env.SURVEY_DB.batch(statements);
  } catch (error) {
    console.error("member-survey write failed", error);
    return json({ error: "unavailable" }, 503);
  }
  return json({ ok: true }, 201);
};
