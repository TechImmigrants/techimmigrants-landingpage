import { useState } from "react";
import { MemberPage } from "@/components/MemberPage";
import "./member-survey.css";
import { surveyContent, surveyPath, type SurveyLocale } from "./content";
import { SurveyForm } from "./SurveyForm";
import { SurveyThanks } from "./SurveyThanks";

export default function SurveyPage({ locale }: { locale: SurveyLocale }) {
  const t = surveyContent[locale];
  const [sent, setSent] = useState(false);

  return (
    <MemberPage locale={locale} paths={surveyPath} title={t.pageTitle}>
      <main className="ti-shell ti-survey">
        {sent ? (
          <SurveyThanks locale={locale} />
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
          </>
        )}
      </main>
    </MemberPage>
  );
}
