import { MemberPage } from "@/components/MemberPage";
import { englishSiteUrl } from "@/content/communityData";
import { externalLinkProps } from "@/english/lib/externalLink";
import { joinPath } from "@/join/content";
import { checklistPath, intro, invitation, opinions, sections, sources } from "./content";
import "./resume-checklist.css";

/** Only in Persian, so the language switch leads to the English homepage. */
const paths = { en: englishSiteUrl, fa: checklistPath };

export default function ResumeChecklistPage() {
  return (
    <MemberPage locale="fa" paths={paths} title={intro.pageTitle}>
      <main className="ti-shell ti-checklist">
        <header>
          <h1>{intro.title}</h1>
          <p className="ti-lead">{intro.lead}</p>
          <p>{intro.people}</p>
        </header>

        {sections.map(({ title, items, examples, note }) => (
          <section key={title}>
            <h2>{title}</h2>
            <ul className="ti-checklist__items">
              {items.map((item) => (
                <li key={item}>
                  <label>
                    <input type="checkbox" />
                    <span>{item}</span>
                  </label>
                </li>
              ))}
            </ul>
            {examples ? (
              <table>
                <thead>
                  <tr>
                    <th scope="col">به‌جای این</th>
                    <th scope="col">این رو بنویس</th>
                  </tr>
                </thead>
                <tbody>
                  {examples.map(({ before, after }) => (
                    <tr key={before}>
                      <td>{before}</td>
                      <td>{after}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            {note ? <p className="ti-checklist__note">{note}</p> : null}
          </section>
        ))}

        <section>
          <h2>{opinions.title}</h2>
          {opinions.items.map(({ topic, said, ours }) => (
            <div className="ti-checklist__opinion" key={topic}>
              <h3>{topic}</h3>
              <p>{said}</p>
              <p>
                <strong>{opinions.ours}</strong> {ours}
              </p>
            </div>
          ))}
        </section>

        <section>
          <h2>{sources.title}</h2>
          <p>{sources.lead}</p>
          {sources.people.map(({ name, links }) => (
            <div className="ti-checklist__source" key={name}>
              <h3>{name}</h3>
              <ul>
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <a href={href} {...externalLinkProps(href)}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <p>
          {invitation.text} <a href={joinPath.fa}>{invitation.link}</a>
        </p>
      </main>
    </MemberPage>
  );
}
