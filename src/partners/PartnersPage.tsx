import { useEffect, useState } from "react";
import { MemberPage } from "@/components/MemberPage";
import { communityStats } from "@/content/communityData";
import { ActionButton } from "@/english/components/ActionButton";
import { cx } from "@/english/lib/cx";
import { fetchResults } from "@/member-survey/api";
import { inPersian } from "@/lives/format";
import { surveyContent } from "@/member-survey/content";
import { countryName } from "@/member-survey/countries";
import { ResultBars } from "@/member-survey/ResultBars";
import { MIN_GROUP, type ResultField, type SurveyResults } from "@/member-survey/results";
import "@/member-survey/member-survey.css";
import { partnersContent, partnersEmail, partnersPath, type PartnersLocale } from "./content";
import "./partners.css";

const followers = {
  telegram: communityStats.telegramMembers,
  youtube: communityStats.youtubeSubscribers,
  x: communityStats.xFollowers,
  linkedin: communityStats.linkedinFollowers,
  instagram: communityStats.instagramFollowers,
};
const channels = Object.keys(followers) as (keyof typeof followers)[];

export default function PartnersPage({ locale }: { locale: PartnersLocale }) {
  const t = partnersContent[locale];
  const mailto = `mailto:${partnersEmail}?subject=${encodeURIComponent(t.emailSubject)}`;

  return (
    <MemberPage locale={locale} paths={partnersPath} title={t.pageTitle}>
      <main className="ti-shell ti-partners">
        <header>
          <h1>{t.title}</h1>
          <p className="ti-lead">{t.lead}</p>
          <ActionButton href={mailto}>{t.email}</ActionButton>
        </header>

        <section aria-labelledby="partners-reach">
          <h2 id="partners-reach">{t.reach.title}</h2>
          <dl className="ti-partners__facts">
            {t.reach.facts.map(([value, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <dl className="ti-partners__channels">
            {channels.map((channel) => (
              <div key={channel}>
                <dt>{t.channels[channel]}</dt>
                <dd>{locale === "fa" ? `${inPersian(parseFloat(followers[channel]))} هزار` : followers[channel]}</dd>
              </div>
            ))}
          </dl>
          <p className="ti-partners__note">{t.reach.note}</p>
        </section>

        <SurveySection locale={locale} />

        <section aria-labelledby="partners-ideas">
          <h2 id="partners-ideas">{t.ideas.title}</h2>
          <ItemList items={t.ideas.items} />
        </section>

        <section aria-labelledby="partners-principles">
          <h2 id="partners-principles">{t.principles.title}</h2>
          <ItemList items={t.principles.items} />
        </section>

        <section aria-labelledby="partners-closing">
          <h2 id="partners-closing">{t.closing.title}</h2>
          <p>{t.closing.body}</p>
          <p>
            {t.emailHint}{" "}
            <a className="ti-partners__address" href={mailto} dir="ltr">
              {partnersEmail}
            </a>
          </p>
        </section>
      </main>
    </MemberPage>
  );
}

function ItemList({ items }: { items: { title: string; body: string }[] }) {
  return (
    <ul className={cx("ti-partners__items", items.length === 4 && "ti-partners__items--pairs")}>
      {items.map(({ title, body }) => (
        <li key={title}>
          <h3>{title}</h3>
          <p>{body}</p>
        </li>
      ))}
    </ul>
  );
}

/** Stays away until enough members have answered the survey. */
function SurveySection({ locale }: { locale: PartnersLocale }) {
  const t = partnersContent[locale].survey;
  const [results, setResults] = useState<SurveyResults | null>(null);

  useEffect(() => {
    fetchResults().then(setResults, () => setResults(null));
  }, []);

  const fields = (Object.keys(t.charts) as ResultField[]).filter((field) => results?.breakdowns[field]);
  if (!results || !fields.length) return null;

  const { questions } = surveyContent[locale];
  const label = (field: ResultField) => (id: string) =>
    field === "country"
      ? countryName(id, locale, t.undisclosed)
      : ((questions[field] as { options: Record<string, string> }).options[id] ?? id);
  const number = new Intl.NumberFormat(locale);

  return (
    <section aria-labelledby="partners-survey">
      <h2 id="partners-survey">{t.title}</h2>
      <p className="ti-partners__note">{t.note(number.format(results.total), number.format(MIN_GROUP))}</p>
      <div className="ti-bars-grid">
        {fields.map((field) => (
          <ResultBars
            key={field}
            title={t.charts[field]}
            breakdown={results.breakdowns[field]!}
            label={label(field)}
            locale={locale}
            limit={10}
          />
        ))}
      </div>
    </section>
  );
}
