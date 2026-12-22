import { useEffect, useRef, useState } from "react";
import { ActionButton } from "@/english/components/ActionButton";
import { fetchResults } from "./api";
import { surveyContent, surveyPath, type SurveyLocale } from "./content";
import { countryName } from "./countries";
import { ResultBars } from "./ResultBars";
import type { SurveyResults } from "./results";

export function SurveyThanks({ locale }: { locale: SurveyLocale }) {
  const t = surveyContent[locale];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [results, setResults] = useState<SurveyResults | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
    fetchResults().then(setResults).catch(() => setResults(null));
  }, []);

  const link = `${window.location.origin}${surveyPath[locale]}`;
  const telegram = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(t.thanks.shareText)}`;
  const { country, role } = results?.breakdowns ?? {};

  return (
    <div className="ti-survey__thanks">
      <h1 ref={headingRef} tabIndex={-1}>
        {t.thanks.title}
      </h1>
      <p className="ti-lead">{t.thanks.body}</p>
      <div className="ti-survey__share">
        <ActionButton href={telegram} platform="telegram">
          {t.thanks.share}
        </ActionButton>
        <button
          className="ti-button ti-button--quiet"
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(link).then(
              () => setCopied(true),
              () => setCopied(false),
            );
          }}
        >
          <span aria-live="polite">{copied ? t.thanks.copied : t.thanks.copy}</span>
        </button>
      </div>

      {country || role ? (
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
      ) : results && !results.ready ? (
        <p className="ti-survey__pending">{t.thanks.pending}</p>
      ) : null}
    </div>
  );
}
