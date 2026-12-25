import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { testimonials, type Testimonial } from "@/data/testimonials";
import { externalLinkProps } from "@/english/lib/externalLink";
import { videoUrl } from "@/persian-home/content";

function MemberVideo({ id, name }: Pick<Testimonial, "id" | "name">) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  function play() {
    setStarted(true);
    // The play button disappears, so the keyboard position moves to the video.
    videoRef.current?.focus();
    // If the browser refuses, its own controls are now visible to try again.
    videoRef.current?.play().catch(() => undefined);
  }

  return (
    <div className="fa-members__video">
      <video
        ref={videoRef}
        src={`/members/${id}.mp4`}
        poster={`/members/${id}.jpg`}
        preload="none"
        playsInline
        controls={started}
        tabIndex={started ? 0 : -1}
        aria-label={`ویدیوی ${name}`}
        // One voice at a time.
        onPlay={(event) => {
          for (const other of document.querySelectorAll("video"))
            if (other !== event.currentTarget) other.pause();
        }}
      >
        <track kind="captions" src={`/members/${id}.fa.vtt`} srcLang="fa" label="فارسی" />
      </video>
      {started ? null : (
        <button type="button" onClick={play} aria-label={`پخش ویدیوی ${name}`}>
          <span className="fa-hero__play">
            <Play aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  );
}

export function TestimonialsSection() {
  if (testimonials.length === 0) return null;

  return (
    <section className="fa-home__section ti-shell" aria-labelledby="members-title">
      <h2 id="members-title">اعضا چی می‌گن؟</h2>
      <ul className="fa-members">
        {testimonials.map(({ id, name, role, country, text, more, live }) => {
          const href = `${videoUrl(live.youtubeId)}?t=${live.seconds}`;
          return (
            <li key={id}>
              <figure>
                <MemberVideo id={id} name={name} />
                <figcaption>{[name, role, country].filter(Boolean).join("، ")}</figcaption>
                <blockquote>
                  <p>«{text}</p>
                  <p>{more}»</p>
                </blockquote>
              </figure>
              <a className="fa-home__link" href={href} {...externalLinkProps(href)}>
                لایو کامل {name} رو ببین
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
