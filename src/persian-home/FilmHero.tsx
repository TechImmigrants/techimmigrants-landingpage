import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { hero } from "./content";
import { JoinButton } from "./JoinButton";

export function FilmHero() {
  const filmRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  function play() {
    setStarted(true);
    // The play button disappears, so the keyboard position moves to the film.
    filmRef.current?.focus();
    // If the browser refuses, its own controls are now visible to try again.
    filmRef.current?.play().catch(() => undefined);
  }

  return (
    <section className="fa-hero ti-surface--inverse">
      <div className="fa-hero__inner ti-shell--wide">
        <div className="fa-hero__copy">
          <h1>{hero.title}</h1>
          <p className="fa-hero__lead">{hero.lead}</p>
        </div>

        <div className="fa-hero__film">
          <video
            ref={filmRef}
            poster="/home/intro-cover.jpg"
            preload="none"
            playsInline
            controls={started}
            tabIndex={started ? 0 : -1}
            aria-label={hero.film}
          >
            {/* Phones get the lighter file. A browser that ignores "media" takes it too. */}
            <source src="/home/intro-v10-720p.mp4" type="video/mp4" media="(max-width: 760px)" />
            <source src="/home/intro-v10-1080p.mp4" type="video/mp4" />
            <track kind="captions" src="/home/intro-v10.fa.vtt" srcLang="fa" label="فارسی" />
          </video>
          {started ? null : (
            <button type="button" onClick={play}>
              <span className="fa-hero__play">
                <Play aria-hidden="true" />
              </span>
              {hero.play}
            </button>
          )}
        </div>

        <div className="fa-hero__action">
          <JoinButton />
          <small>{hero.note}</small>
        </div>
      </div>
    </section>
  );
}
