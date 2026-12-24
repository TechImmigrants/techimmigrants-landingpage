import { useState } from "react";
import { externalLinkProps } from "@/english/lib/externalLink";
import { topics, videoImage, videoUrl } from "./content";

export function TopicPicker() {
  const [selected, setSelected] = useState(topics[0]);

  return (
    <section className="fa-home__section ti-shell" aria-labelledby="topics-title">
      <h2 id="topics-title">الان کجای مسیر گیر کردی؟</h2>

      <div className="fa-topics__choices" role="group" aria-labelledby="topics-title">
        {topics.map((topic) => (
          <button
            key={topic.name}
            type="button"
            aria-pressed={topic === selected}
            onClick={() => setSelected(topic)}
          >
            {topic.name}
          </button>
        ))}
      </div>

      <ul className="fa-topics__videos" aria-live="polite">
        {selected.videos.map(({ youtubeId, title }) => (
          <li key={youtubeId}>
            <a href={videoUrl(youtubeId)} {...externalLinkProps(videoUrl(youtubeId))}>
              <img src={videoImage(youtubeId)} alt="" width={560} height={315} loading="lazy" />
              <h3>{title}</h3>
            </a>
          </li>
        ))}
      </ul>

      <a className="fa-home__link" href="/fa/interviews">
        همه‌ی مصاحبه‌ها رو ببین
      </a>
    </section>
  );
}
