import { useMemo } from "react";
import type { SurveyLocale } from "./content";
import { commonCountries, countryName, sortedCountries } from "./countries";

interface CountryOptionsProps {
  locale: SurveyLocale;
  /** Heading of the shortcuts at the top of the list. */
  common: string;
  /** Heading of every other country. */
  all: string;
}

export function CountryOptions({ locale, common, all }: CountryOptionsProps) {
  const countries = useMemo(() => sortedCountries(locale), [locale]);

  return (
    <>
      <optgroup label={common}>
        {commonCountries.map((code) => (
          <option key={code} value={code}>
            {countryName(code, locale, code)}
          </option>
        ))}
      </optgroup>
      <optgroup label={all}>
        {countries
          .filter(({ code }) => !commonCountries.includes(code))
          .map(({ code, name }) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
      </optgroup>
    </>
  );
}
