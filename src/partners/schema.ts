// Shared by the page, the API function and the tests.

import { webAddress } from "../guest/schema.ts";
import { isEmail } from "../member-survey/schema.ts";

/** Stored with every request, so change the wording freely but never reuse an id. */
export const partnershipKinds = [
  "live", "webinar", "guest", "jobs", "promotion", "newsletter", "offer", "event",
] as const;
export const kindChoices = [...partnershipKinds, "other"] as const;

export type PartnershipKind = (typeof partnershipKinds)[number];
export type KindChoice = (typeof kindChoices)[number];

export const limits = { company: 120, name: 100, link: 300, message: 2000 } as const;

export interface PartnerRequest {
  kinds: KindChoice[];
  company: string;
  name: string;
  email: string;
  link: string | null;
  message: string | null;
  locale: "en" | "fa";
}

export type PartnerField = Exclude<keyof PartnerRequest, "locale">;

export type PartnerResult =
  | { ok: true; request: PartnerRequest }
  | { ok: false; field: PartnerField | "body" };

export function parsePartnerRequest(input: unknown): PartnerResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, field: "body" };
  }
  const body = input as Record<string, unknown>;
  const text = (key: "company" | "name" | "message") =>
    typeof body[key] === "string" ? body[key].trim() : "";
  const fits = (key: "company" | "name") => text(key) !== "" && text(key).length <= limits[key];

  const chosen: unknown[] = Array.isArray(body.kinds) ? body.kinds : [];
  const known = chosen.every((kind) => (kindChoices as readonly unknown[]).includes(kind));
  if (!chosen.length || !known) return { ok: false, field: "kinds" };
  // In the order of the list and without repeats, whatever order people picked them in.
  const kinds = kindChoices.filter((kind) => chosen.includes(kind));

  if (!fits("company")) return { ok: false, field: "company" };
  if (!fits("name")) return { ok: false, field: "name" };

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!isEmail(email)) return { ok: false, field: "email" };

  let link: string | null = null;
  if (body.link !== null && body.link !== undefined && body.link !== "") {
    link = typeof body.link === "string" ? webAddress(body.link) : null;
    if (!link) return { ok: false, field: "link" };
  }

  // "Something else" says nothing on its own.
  const message = text("message");
  if (message.length > limits.message || (!message && kinds.includes("other"))) {
    return { ok: false, field: "message" };
  }

  return {
    ok: true,
    request: {
      kinds,
      company: text("company"),
      name: text("name"),
      email,
      link,
      message: message || null,
      locale: body.locale === "en" ? "en" : "fa",
    },
  };
}
