import { useEffect, useState } from "react";
import { CommunityFooter } from "@/components/community-footer/CommunityFooter";
import { Navbar } from "@/components/landing/Navbar";
import { SiteHeader } from "@/english/components/SiteHeader";
import { homeNavigation } from "@/english/content/navigation";
import { cx } from "@/english/lib/cx";
import "@/english/styles/index.css";
import "./member-survey.css";
import { surveyContent, surveyPath, type SurveyLocale } from "./content";
import { SurveyForm } from "./SurveyForm";
import { SurveyThanks } from "./SurveyThanks";

export default function SurveyPage({ locale }: { locale: SurveyLocale }) {
  const t = surveyContent[locale];
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const previous = document.title;
    document.title = t.pageTitle;
    document.body.classList.add("ti-page-active");
    return () => {
      document.title = previous;
      document.body.classList.remove("ti-page-active");
    };
  }, [t.pageTitle]);

  return (
    <div
      className={cx("ti ti-survey-page", locale === "fa" && "ti-theme--fa")}
      dir={locale === "fa" ? "rtl" : "ltr"}
      id="top"
      lang={locale}
    >
      {locale === "fa" ? (
        <Navbar englishHref={surveyPath.en} />
      ) : (
        <SiteHeader
          brand={{ href: "/", label: "Tech Immigrants homepage" }}
          language={{
            direction: "rtl",
            hint: "Persian",
            href: surveyPath.fa,
            label: "فارسی",
            locale: "fa",
          }}
          navigation={homeNavigation}
        />
      )}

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

      <CommunityFooter locale={locale} />
    </div>
  );
}
