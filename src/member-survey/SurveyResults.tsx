import { surveyContent, type SurveyLocale } from "./content";
import { countryName } from "./countries";
import { ResultBars } from "./ResultBars";
import type { SurveyResults as Results } from "./results";

/** Where members live and what they do. Empty until enough members have answered. */
export function SurveyResults({ locale, results }: { locale: SurveyLocale; results: Results | null }) {
  const t = surveyContent[locale];
  const { country, role } = results?.breakdowns ?? {};
  if (!country && !role) return null;

  return (
    <div className="ti-survey__results">
      {country ? (
        <ResultBars
          title={t.thanks.countries}
          breakdown={country}
          label={(id) => countryName(id, locale, t.questions.country.undisclosed)}
          locale={locale}
        />
      ) : null}
      {role ? (
        <ResultBars
          title={t.thanks.roles}
          breakdown={role}
          label={(id) => t.questions.role.options[id] ?? id}
          locale={locale}
        />
      ) : null}
    </div>
  );
}
