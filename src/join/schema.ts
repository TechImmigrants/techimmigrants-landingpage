// Shared by the form, the API function and the tests.

import { countryCodes, isEmail } from "../member-survey/schema.ts";

/** Stored with every signup. Change it whenever the consent text in content.ts changes. */
export const CONSENT_VERSION = "2026-12-24";

export interface Signup {
  email: string;
  country: string | null;
  locale: "en" | "fa";
}

export type SignupResult =
  | { ok: true; signup: Signup }
  | { ok: false; field: "body" | "email" | "country" | "consent" };

export function parseSignup(input: unknown): SignupResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, field: "body" };
  }
  const body = input as Record<string, unknown>;

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!isEmail(email)) return { ok: false, field: "email" };

  const country = body.country ?? null;
  if (country !== null && !(countryCodes as readonly unknown[]).includes(country)) {
    return { ok: false, field: "country" };
  }

  if (body.consent !== true) return { ok: false, field: "consent" };

  return {
    ok: true,
    signup: { email, country: country as string | null, locale: body.locale === "en" ? "en" : "fa" },
  };
}
