import { useEffect, useRef, useState } from "react";
import { ActionButton } from "@/english/components/ActionButton";
import { joinPath } from "@/join/content";
import { surveyContent, surveyPath, type SurveyLocale } from "./content";
import type { SurveyResults as Results } from "./results";
import { SurveyResults } from "./SurveyResults";

export function SurveyThanks({ locale, results }: { locale: SurveyLocale; results: Results | null }) {
  const t = surveyContent[locale];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, []);

  const link = `${window.location.origin}${surveyPath[locale]}`;
  const telegram = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(t.thanks.shareText)}`;

  return (
    <div className="ti-survey__thanks">
      <h1 ref={headingRef} tabIndex={-1}>
        {t.thanks.title}
      </h1>
      <p className="ti-lead">{t.thanks.body}</p>
      <div className="ti-survey__share">
        <a className="ti-button ti-button--join" href={joinPath[locale]}>
          {t.thanks.join}
        </a>
        <ActionButton href={telegram} platform="telegram" variant="quiet">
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

      <SurveyResults locale={locale} results={results} />
      {results && !results.ready ? <p className="ti-survey__pending">{t.thanks.pending}</p> : null}
    </div>
  );
}
