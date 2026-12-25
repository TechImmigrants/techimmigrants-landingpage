// Shared by the form, the API function and the tests.

import { countryCodes, isEmail } from "../member-survey/schema.ts";

export const limits = { name: 100, role: 150, link: 300, topic: 1500 } as const;

export interface GuestRequest {
  name: string;
  email: string;
  role: string;
  topic: string;
  country: string | null;
  link: string | null;
  locale: "en" | "fa";
}

export type GuestField = Exclude<keyof GuestRequest, "locale">;

export type GuestResult =
  | { ok: true; request: GuestRequest }
  | { ok: false; field: GuestField | "body" };

/** Accepts a web address with or without https://, and returns it with one. Anything else is null. */
export function webAddress(value: string): string | null {
  const text = value.trim();
  const withScheme = /^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withScheme);
    const usable = /^https?:$/.test(url.protocol) && /^[^\s.]+(\.[^\s.]+)+$/.test(url.hostname);
    return usable && !/\s/.test(text) && !url.username && url.href.length <= limits.link
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export function parseGuestRequest(input: unknown): GuestResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, field: "body" };
  }
  const body = input as Record<string, unknown>;
  const text = (key: "name" | "role" | "topic") => {
    const value = typeof body[key] === "string" ? body[key].trim() : "";
    return value.length <= limits[key] ? value : "";
  };

  const name = text("name");
  if (!name) return { ok: false, field: "name" };

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!isEmail(email)) return { ok: false, field: "email" };

  const role = text("role");
  if (!role) return { ok: false, field: "role" };

  const country = body.country ?? null;
  if (country !== null && !(countryCodes as readonly unknown[]).includes(country)) {
    return { ok: false, field: "country" };
  }

  let link: string | null = null;
  if (body.link !== null && body.link !== undefined && body.link !== "") {
    link = typeof body.link === "string" ? webAddress(body.link) : null;
    if (!link) return { ok: false, field: "link" };
  }

  const topic = text("topic");
  if (!topic) return { ok: false, field: "topic" };

  return {
    ok: true,
    request: {
      name,
      email,
      role,
      topic,
      country: country as string | null,
      link,
      locale: body.locale === "en" ? "en" : "fa",
    },
  };
}
