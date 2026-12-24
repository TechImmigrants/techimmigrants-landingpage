import { useEffect, useState } from "react";
import { CommunityFooter } from "@/components/community-footer/CommunityFooter";
import { communityStats } from "@/content/communityData";
import { ActionButton } from "@/english/components/ActionButton";
import { SiteHeader } from "@/english/components/SiteHeader";
import { homeNavigation } from "@/english/content/navigation";
import { siteLinks } from "@/english/content/site";
import "./member-survey.css";
import { fetchResults } from "./api";
import { surveyContent } from "./content";
import { countryName } from "./countries";
import { ResultBars } from "./ResultBars";
import { MIN_GROUP, MIN_TOTAL, type ResultField, type SurveyResults } from "./results";

const reach = [
  ["Telegram followers", communityStats.telegramMembers],
  ["YouTube subscribers", communityStats.youtubeSubscribers],
  ["X followers", communityStats.xFollowers],
  ["LinkedIn followers", communityStats.linkedinFollowers],
  ["Instagram followers", communityStats.instagramFollowers],
  ["YouTube watch hours", communityStats.watchHours],
];

const charts: [ResultField, string][] = [
  ["country", "Where they live"],
  ["stage", "Where they are with moving"],
  ["role", "What they do"],
  ["experience", "Years in tech"],
  ["workplace", "Where they work"],
  ["equipment", "Who chooses their equipment"],
  ["gear", "What they plan to buy in the next 12 months"],
  ["help", "What would help them most"],
];

export default function AudiencePage() {
  const t = surveyContent.en;
  const [results, setResults] = useState<SurveyResults | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const previous = document.title;
    document.title = "Our audience | Tech Immigrants";
    document.body.classList.add("ti-page-active");
    // Shared by link with partners, so keep it out of search results.
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.append(robots);
    fetchResults().then(setResults).catch(() => setFailed(true));
    return () => {
      document.title = previous;
      document.body.classList.remove("ti-page-active");
      robots.remove();
    };
  }, []);

  const label = (field: ResultField) => (id: string) => {
    if (field === "country") return countryName(id, "en", "Undisclosed");
    return (t.questions[field] as { options: Record<string, string> }).options[id] ?? id;
  };
  const visible = charts.filter(([field]) => results?.breakdowns[field]);

  return (
    <div className="ti" id="top">
      <SiteHeader
        brand={{ href: siteLinks.english, label: "Tech Immigrants homepage" }}
        navigation={homeNavigation}
      />
      <main className="ti-shell ti-audience">
        <div className="ti-audience__head">
          <h1>Persian speakers building tech careers across borders</h1>
          <p className="ti-lead">
            Tech Immigrants has been volunteer-run since 2020. Members come for first-hand
            experience with CVs, interviews, visas and relocation.
          </p>
          <ActionButton href={siteLinks.linkedin} platform="linkedin">
            Talk to us about a partnership
          </ActionButton>
        </div>

        <section aria-labelledby="audience-reach">
          <h2 id="audience-reach">Reach</h2>
          <dl className="ti-audience__reach">
            {reach.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="ti-audience__note">
            Approximate figures. Some people follow us on more than one channel.
          </p>
        </section>

        <section aria-labelledby="audience-survey">
          <h2 id="audience-survey">Who they are</h2>
          {visible.length && results ? (
            <>
              <p className="ti-audience__note">
                From {results.total.toLocaleString("en")}+ members who chose to answer our survey.
                They may not represent every follower. Groups smaller than {MIN_GROUP} are left out
                to protect members, and people could pick several answers to some questions.
              </p>
              <div className="ti-audience__grid">
                {visible.map(([field, title]) => (
                  <ResultBars
                    key={field}
                    title={title}
                    breakdown={results.breakdowns[field]!}
                    label={label(field)}
                    locale="en"
                    limit={10}
                  />
                ))}
              </div>
            </>
          ) : (
            <p className="ti-audience__note" role="status">
              {failed
                ? "Survey results can't be loaded right now. Please try again later."
                : results
                  ? `We're surveying members now. Results appear here once ${MIN_TOTAL} have answered.`
                  : "Loading survey results…"}
            </p>
          )}
        </section>
      </main>
      <CommunityFooter locale="en" />
    </div>
  );
}
