import { externalLinkProps } from "@/english/lib/externalLink";
import { stories, videoUrl } from "./content";

export function Stories() {
  return (
    <section className="fa-stories" aria-labelledby="stories-title">
      <div className="fa-home__section ti-shell">
        <h2 id="stories-title">از همون‌جایی شروع کردن که تو هستی</h2>
        <ul className="fa-stories__list">
          {stories.map((story) => (
            <li key={story.youtubeId}>
              <h3>{story.result}</h3>
              <p>{story.body}</p>
              <a
                className="fa-home__link"
                href={videoUrl(story.youtubeId)}
                {...externalLinkProps(videoUrl(story.youtubeId))}
              >
                {story.link}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
