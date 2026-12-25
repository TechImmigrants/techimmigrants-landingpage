// Finds countries by what people type, in Persian or English, on either page.

import { countryCodes } from "../member-survey/schema.ts";

export interface Country {
  code: string;
  name: string;
  /** Every name people may type for it, ready to compare. */
  keys: string[];
}

/** Everyday names that differ from the official ones. */
const otherNames: Record<string, string[]> = {
  AE: ["UAE", "Emirates", "Dubai", "دبی", "دوبی"],
  CZ: ["Czech Republic", "جمهوری چک"],
  DE: ["Deutschland"],
  GB: ["UK", "Britain", "England", "Scotland", "Wales", "انگلیس", "انگلستان", "اسکاتلند"],
  KR: ["Korea", "کره"],
  NL: ["Holland"],
  TR: ["Turkey"],
  US: ["USA", "America", "آمریکا"],
};

/** Ignores case, accents, spaces, half-spaces and the Arabic forms of ی and ک. */
export function simplify(text: string) {
  return text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[^\p{L}\p{N}]/gu, "");
}

export function countryList(locale: "en" | "fa"): Country[] {
  const shown = new Intl.DisplayNames([locale], { type: "region" });
  const other = new Intl.DisplayNames([locale === "fa" ? "en" : "fa"], { type: "region" });
  return countryCodes
    .map((code) => {
      const name = shown.of(code) ?? code;
      const keys = [name, other.of(code) ?? code, ...(otherNames[code] ?? [])].map(simplify);
      return { code, name, keys };
    })
    .sort((a, b) => a.name.localeCompare(b.name, locale));
}

/** Countries that match, best first: the exact name, then names that start with the text, then the rest. */
export function searchCountries(countries: Country[], text: string): Country[] {
  const typed = simplify(text);
  if (!typed) return [];
  const rank = ({ keys }: Country) => {
    if (keys.includes(typed)) return 0;
    if (keys.some((key) => key.startsWith(typed))) return 1;
    return keys.some((key) => key.includes(typed)) ? 2 : 3;
  };
  return countries
    .map((country) => ({ country, rank: rank(country) }))
    .filter((match) => match.rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .map((match) => match.country);
}

/** The one country the text can mean, if there is only one. */
export function countryFromText(countries: Country[], text: string): Country | undefined {
  const typed = simplify(text);
  const matches = searchCountries(countries, text);
  return matches.length === 1 || matches[0]?.keys.includes(typed) ? matches[0] : undefined;
}
