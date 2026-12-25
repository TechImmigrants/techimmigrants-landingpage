import { useEffect, useState } from "react";
import { MemberPage } from "@/components/MemberPage";
import { fetchResults } from "./api";
import "./member-survey.css";
import { surveyContent, surveyPath, type SurveyLocale } from "./content";
import type { SurveyResults as Results } from "./results";
import { SurveyForm } from "./SurveyForm";
import { SurveyResults } from "./SurveyResults";
import { SurveyThanks } from "./SurveyThanks";

export default function SurveyPage({ locale }: { locale: SurveyLocale }) {
  const t = surveyContent[locale];
  const [sent, setSent] = useState(false);
  const [results, setResults] = useState<Results | null>(null);

  useEffect(() => {
    fetchResults().then(setResults, () => setResults(null));
  }, [sent]);

  return (
    <MemberPage locale={locale} paths={surveyPath} title={t.pageTitle}>
      <main className="ti-shell ti-survey">
        {sent ? (
          <SurveyThanks locale={locale} results={results} />
        ) : (
          <>
            <div className="ti-survey__intro">
              <span className="ti-eyebrow">{t.eyebrow}</span>
              <h1>{t.title}</h1>
              <p className="ti-lead">{t.lead}</p>
              <div className="ti-survey__benefits">
                <h2>{t.benefitsTitle}</h2>
                <ul>
                  {t.benefits.map((benefit) => (
                    <li key={benefit.title}>
                      <strong>{benefit.title}</strong>
                      <span>{benefit.body}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <SurveyForm locale={locale} onSent={() => setSent(true)} />
            <SurveyResults locale={locale} results={results} />
          </>
        )}
      </main>
    </MemberPage>
  );
}
