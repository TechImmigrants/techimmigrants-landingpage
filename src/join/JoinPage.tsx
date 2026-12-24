import { useEffect, useRef, useState } from "react";
import { MemberPage } from "@/components/MemberPage";
import { ActionButton } from "@/english/components/ActionButton";
import { siteLinks } from "@/english/content/site";
import { surveyPath } from "@/member-survey/content";
import "@/member-survey/member-survey.css";
import { joinContent, joinPath, type JoinLocale } from "./content";
import { JoinForm } from "./JoinForm";
import "./join.css";

export default function JoinPage({ locale }: { locale: JoinLocale }) {
  const t = joinContent[locale];
  const [joined, setJoined] = useState<"done" | "confirm" | null>(null);

  return (
    <MemberPage locale={locale} paths={joinPath} title={t.pageTitle}>
      <main className="ti-shell ti-survey ti-join">
        {joined ? (
          <JoinThanks locale={locale} confirm={joined === "confirm"} />
        ) : (
          <>
            <div className="ti-join__intro">
              <h1>{t.title}</h1>
              <p className="ti-lead">{t.lead}</p>
              {t.gift ? <p>{t.gift.promise}</p> : null}
            </div>
            <JoinForm locale={locale} onJoined={(confirm) => setJoined(confirm ? "confirm" : "done")} />
            <p className="ti-join__survey">
              {t.survey} <a href={surveyPath[locale]}>{t.surveyLink}</a>
            </p>
          </>
        )}
      </main>
    </MemberPage>
  );
}

function JoinThanks({ locale, confirm }: { locale: JoinLocale; confirm: boolean }) {
  const { gift, thanks: t } = joinContent[locale];
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="ti-survey__thanks">
      <h1 ref={headingRef} tabIndex={-1}>
        {confirm ? t.confirmTitle : t.title}
      </h1>
      <p className="ti-lead">{confirm ? t.confirmBody : t.body}</p>
      <div className="ti-survey__share">
        {gift ? <ActionButton href={gift.href}>{gift.link}</ActionButton> : null}
        <ActionButton
          href={siteLinks.telegram}
          platform="telegram"
          variant={gift ? "quiet" : "primary"}
        >
          {t.telegram}
        </ActionButton>
      </div>
    </div>
  );
}
