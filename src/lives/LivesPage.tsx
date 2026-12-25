import { useDeferredValue, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Footer } from "@/components/landing/Footer";
import { Navbar } from "@/components/landing/Navbar";
import { cx } from "@/english/lib/cx";
import { externalLinkProps } from "@/english/lib/externalLink";
import { videoUrl } from "@/persian-home/content";
import { JoinBand } from "@/persian-home/JoinBand";
import "@/persian-home/persian-home.css";
import { livesPage } from "./content";
import { Face } from "./Face";
import { inPersian } from "./format";
import { GuestMap } from "./GuestMap";
import {
  countGuests,
  countries,
  countryName,
  fields,
  filterGuests,
  guestName,
  guestRole,
  guests,
  livesIn,
  matchingTitle,
  years,
  type Filters,
  type Guest,
} from "./guests";
import "./lives.css";

const FIRST_CARDS = 12;

const choices = {
  country: { all: "همه‌ی کشورها", options: Object.entries({ ...countries, IR: "ایران" }) },
  year: { all: "همه‌ی سال‌ها", options: years.map((year) => [String(year), inPersian(year)]) },
  field: { all: "همه‌ی شغل‌ها", options: Object.entries(fields) },
} as const;
type Choice = keyof typeof choices;
const choiceNames = Object.keys(choices) as Choice[];

export default function LivesPage() {
  const [address, setAddress] = useSearchParams();
  const [typed, setTyped] = useState("");
  const [showAll, setShowAll] = useState(false);
  const text = useDeferredValue(typed);

  // The chosen filters are part of the address, so a filtered page can be shared.
  const chosen = (name: Choice) => {
    const value = address.get(name) ?? "";
    return choices[name].options.some(([option]) => option === value) ? value : "";
  };
  const country = chosen("country");
  const year = chosen("year");
  const field = chosen("field");
  const filtered = Boolean(text || country || year || field);

  const people = useMemo(
    () => filterGuests({ text, country, year, field }),
    [text, country, year, field],
  );
  const anyCountry = useMemo(
    () => filterGuests({ text, country: "", year, field }),
    [text, year, field],
  );

  const choose = (name: Choice, value: string) =>
    setAddress(
      (current) => {
        if (value) current.set(name, value);
        else current.delete(name);
        return current;
      },
      { replace: true, preventScrollReset: true },
    );

  const clear = () => {
    setTyped("");
    setAddress({}, { replace: true, preventScrollReset: true });
  };

  const count = countGuests(people);
  const cards = filtered || showAll ? people : people.slice(0, FIRST_CARDS);

  return (
    <div id="top" className="ti-theme ti-theme--fa fa-home fa-lives" dir="rtl">
      <Navbar />
      <main>
        <div className="fa-lives__inner ti-shell">
          <p className="fa-lives__label">{livesPage.label}</p>
          <h1>{livesPage.title}</h1>
          <p className="fa-lives__lead">{livesPage.lead}</p>

          <GuestMap
            people={anyCountry}
            country={country}
            year={year}
            onCountryChange={(value) => choose("country", value)}
          />

          <div className="fa-lives__filters" role="search">
            <input
              type="search"
              value={typed}
              placeholder="اسم، شغل، شرکت یا موضوع"
              aria-label="جست‌وجوی مهمون یا موضوع"
              onChange={(event) => setTyped(event.target.value)}
            />
            {choiceNames.map((name) => (
              <FilterSelect
                key={name}
                name={name}
                filters={{ text, country, year, field }}
                onChange={(value) => choose(name, value)}
              />
            ))}
          </div>

          <div className="fa-lives__count">
            <p aria-live="polite">
              {people.length === 0
                ? "کسی با این مشخصات پیدا نشد."
                : filtered
                  ? `${inPersian(count)} نفر از ${inPersian(countGuests(guests))} مهمون${count < people.length ? "، به‌علاوه‌ی میزبان" : ""}`
                  : `${inPersian(count)} مهمون`}
            </p>
            {filtered ? (
              <button type="button" className="fa-home__link" onClick={clear}>
                پاک کردن فیلترها
              </button>
            ) : null}
          </div>

          {people.length === 0 ? (
            <p className="fa-lives__empty">
              شاید چیزی که می‌خوای توی منابع باشه.{" "}
              <Link className="fa-home__link" to="/resources">
                منابع رو ببین
              </Link>
            </p>
          ) : null}
          <ul className="fa-lives__people">
            {cards.map((guest) => (
              <GuestCard key={guest.id} guest={guest} year={year} text={text} />
            ))}
          </ul>
          {cards.length < people.length ? (
            <button type="button" className="fa-lives__more" onClick={() => setShowAll(true)}>
              نمایش همه‌ی {inPersian(count)} مهمون
            </button>
          ) : null}
          <p className="fa-lives__invitation">
            {livesPage.invitation.text}{" "}
            <Link className="fa-home__link" to="/guest">
              {livesPage.invitation.link}
            </Link>
          </p>
          <p className="fa-lives__note">{livesPage.note}</p>
        </div>
        <JoinBand />
      </main>
      <Footer />
    </div>
  );
}

interface FilterSelectProps {
  name: Choice;
  filters: Filters;
  onChange: (value: string) => void;
}

/** Each option says how many people it leaves, given the other filters. */
function FilterSelect({ name, filters, onChange }: FilterSelectProps) {
  const { all, options } = choices[name];
  const value = filters[name];

  return (
    <select
      className={cx(value && "is-chosen")}
      value={value}
      aria-label={all}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{all}</option>
      {options.map(([option, label]) => {
        const matches = filterGuests({ ...filters, [name]: option });
        return (
          <option key={option} value={option} disabled={!matches.length && option !== value}>
            {label} ({inPersian(countGuests(matches))})
          </option>
        );
      })}
    </select>
  );
}

function GuestCard({ guest, year, text }: { guest: Guest; year: string; text: string }) {
  const lives = livesIn(guest, year);
  const role = guestRole(guest);

  return (
    <li className="fa-guest">
      <Face guest={guest} size={72} lazy />
      <div>
        <h2>
          <bdi>{guestName(guest)}</bdi>
          {guest.host ? <span>میزبان</span> : null}
        </h2>
        {role ? (
          <p>
            <bdi>{role}</bdi>
          </p>
        ) : null}
        {guest.company ? (
          <p>
            <bdi>{guest.company}</bdi>
          </p>
        ) : null}
        <p className="fa-guest__facts">
          {[countryName(guest), guest.role && guest.field && fields[guest.field]].filter(Boolean).join(" · ")}
        </p>
        <p className="fa-guest__lives">
          {lives.map((live, index) => {
            const { youtubeId, year: liveYear } = live;
            const title = matchingTitle(live, text);
            const sameYear = lives.filter((live) => live.year === liveYear);
            const number =
              sameYear.length > 1 ? ` (${inPersian(sameYear.indexOf(lives[index]) + 1)})` : "";
            return youtubeId ? (
              <a
                key={youtubeId}
                className="fa-home__link"
                href={videoUrl(youtubeId)}
                aria-label={`${title ?? `لایو ${inPersian(liveYear)}${number}`} با ${guestName(guest)}`}
                {...externalLinkProps(videoUrl(youtubeId))}
              >
                {title ? <bdi>{title}</bdi> : `لایو ${inPersian(liveYear)}${number}`}
              </a>
            ) : (
              <span key={index}>{inPersian(liveYear)}، ویدیو خصوصیه</span>
            );
          })}
        </p>
      </div>
    </li>
  );
}
