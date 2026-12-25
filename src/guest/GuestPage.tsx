import { useEffect, useRef, useState } from "react";
import { MemberPage } from "@/components/MemberPage";
import { ActionButton } from "@/english/components/ActionButton";
import { siteLinks } from "@/english/content/site";
import "@/member-survey/member-survey.css";
import "@/join/join.css";
import { guestContent, guestPath, type GuestLocale } from "./content";
import { GuestForm } from "./GuestForm";
import "./guest.css";

export default function GuestPage({ locale }: { locale: GuestLocale }) {
  const t = guestContent[locale];
  const [sent, setSent] = useState(false);

  return (
    <MemberPage locale={locale} paths={guestPath} title={t.pageTitle}>
      <main className="ti-shell ti-survey ti-join">
        {sent ? (
          <GuestThanks locale={locale} />
        ) : (
          <>
            <div className="ti-join__intro">
              <h1>{t.title}</h1>
              <p className="ti-lead">{t.lead}</p>
              <ul className="ti-guest__facts">
                {t.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>
            <GuestForm locale={locale} onSent={() => setSent(true)} />
          </>
        )}
      </main>
    </MemberPage>
  );
}

function GuestThanks({ locale }: { locale: GuestLocale }) {
  const { thanks: t } = guestContent[locale];
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="ti-survey__thanks">
      <h1 ref={headingRef} tabIndex={-1}>
        {t.title}
      </h1>
      <p className="ti-lead">{t.body}</p>
      <div className="ti-survey__share">
        <ActionButton href={siteLinks.youtube} platform="youtube">
          {t.watch}
        </ActionButton>
      </div>
    </div>
  );
}
