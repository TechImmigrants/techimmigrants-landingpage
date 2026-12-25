// Addresses that lead somewhere else: short ones we share, pages that moved, and pages opened
// under the wrong language. Used by functions/_middleware.ts, and by the app for `npm run dev`.

import { pageAddress, pageKey, pages } from "./pages.ts";

/** Pages that became part of another one, without the language. */
const moved: Record<string, string> = {
  "/audience": "/partners",
  "/blog": "/resources",
  "/interviews": "/lives",
  "/mentors": "/community",
  "/projects": "/resources",
  "/workshops/resume": "/workshops",
};

/** Shared with companies, so without a language it opens in English. */
const ENGLISH_FIRST = "/partners";

// The interviews page had other names for the filters that the lives page has.
const countryCodes: Record<string, string> = {
  Australia: "AU", Austria: "AT", Belgium: "BE", Canada: "CA", Denmark: "DK", Estonia: "EE",
  Finland: "FI", France: "FR", Germany: "DE", "Hong Kong": "HK", Ireland: "IE",
  "Isle of Man": "GB", Italy: "IT", Japan: "JP", Malaysia: "MY", Netherlands: "NL",
  Portugal: "PT", Spain: "ES", Sweden: "SE", Thailand: "TH", UK: "GB", USA: "US",
};
const jobFields: Record<string, string> = {
  Backend: "backend", Data: "data_ml", Designer: "design", "DevOps / SRE": "devops_cloud_sre",
  Founder: "founder", Frontend: "frontend", Mobile: "mobile", "Product Manager": "product",
};

function livesFilters(search: string) {
  const query = new URLSearchParams(search);
  const country = countryCodes[query.get("country") ?? ""];
  const field = jobFields[query.get("role") ?? ""];
  for (const name of ["country", "role", "time"]) query.delete(name);
  if (country) query.set("country", country);
  if (field) query.set("field", field);
  return String(query) && `?${query}`;
}

/** Where an address leads, or undefined when it is a page itself or doesn't exist. */
export function redirectFor(path: string, search = ""): string | undefined {
  const key = pageKey(path);
  if (key in pages) {
    // Links are sometimes typed with capitals, which the app doesn't know.
    return path === path.toLowerCase() ? undefined : pageAddress(key) + search;
  }

  const [, language, rest = "/"] = key.match(/^(\/fa|\/en)?(\/.*)?$/) ?? [];
  const page = rest === "/" ? "" : (moved[rest] ?? rest);
  const order =
    language === "/en" ? ["/en", "", "/fa"]
    : language === "/fa" ? ["/fa"]
    : page === ENGLISH_FIRST ? ["/en"]
    : ["/fa"];
  const target = order.map((prefix) => prefix + page).find((candidate) => candidate in pages);
  if (!target) return undefined;
  return pageAddress(target) + (rest === "/interviews" ? livesFilters(search) : search);
}
