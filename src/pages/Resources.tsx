import { Link } from "react-router-dom";
import { MemberPage } from "@/components/MemberPage";
import { englishSiteUrl, socialProfiles } from "@/content/communityData";
import { resourcesPage } from "@/data/resources";
import { externalLinkProps } from "@/english/lib/externalLink";
import { useBlogPosts } from "@/hooks/useBlogPosts";
import "./resources.css";

const { checklist, articles, tools } = resourcesPage;
const github = socialProfiles.github.url;

export default function Resources() {
  const { posts } = useBlogPosts();

  return (
    <MemberPage locale="fa" paths={{ en: englishSiteUrl, fa: "/fa/resources" }}>
      <main className="ti-shell ti-resources">
        <header>
          <h1>{resourcesPage.title}</h1>
          <p className="ti-lead">{resourcesPage.lead}</p>
        </header>

        <section className="ti-resources__checklist">
          <h2>{checklist.title}</h2>
          <p>{checklist.body}</p>
          <a className="ti-button ti-button--join" href={checklist.href}>
            {checklist.link}
          </a>
        </section>

        {posts.length > 0 ? (
          <section id="articles">
            <h2>{articles.title}</h2>
            <ul>
              {posts.map(({ slug, title, excerpt }) => (
                <li key={slug}>
                  <h3>{title}</h3>
                  <p>{excerpt}</p>
                  <Link className="ti-resources__link" to={`/blog/${slug}`} aria-label={`${articles.link}: ${title}`}>
                    {articles.link}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section id="tools">
          <h2>{tools.title}</h2>
          <ul>
            {tools.items.map(({ name, body }) => (
              <li key={name}>
                <h3>
                  <bdi lang="en">{name}</bdi>
                </h3>
                <p>{body}</p>
                <a
                  className="ti-resources__link"
                  href={`${github}/${name}`}
                  aria-label={`${name}، ${tools.link}`}
                  {...externalLinkProps(github)}
                >
                  {tools.link}
                </a>
              </li>
            ))}
          </ul>
          <a className="ti-resources__link" href={github} {...externalLinkProps(github)}>
            {tools.all}
          </a>
        </section>
      </main>
    </MemberPage>
  );
}
