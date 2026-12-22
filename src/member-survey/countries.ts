import type { SurveyLocale } from "./content";
import { COUNTRY_UNDISCLOSED, countryCodes } from "./schema";

// Shortcuts at the top of the list. Every other country follows alphabetically.
export const commonCountries = ["IR", "DE", "CA", "US", "GB", "NL", "FI", "SE", "TR", "AE"];

export function countryName(code: string, locale: SurveyLocale, undisclosed: string) {
  if (code === COUNTRY_UNDISCLOSED) return undisclosed;
  return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
}

export function sortedCountries(locale: SurveyLocale) {
  const names = new Intl.DisplayNames([locale], { type: "region" });
  return countryCodes
    .map((code) => ({ code, name: names.of(code) ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
}
