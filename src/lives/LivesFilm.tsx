import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import { livesPage } from "./content";

const { film } = livesPage;

/** Its text is too small to read on a phone when the film is wide, so phones get a tall one. */
const chooseShape = () => (window.matchMedia("(max-width: 760px)").matches ? "tall" : "wide");

export function LivesFilm() {
  const filmRef = useRef<HTMLVideoElement>(null);
  const [shape] = useState(chooseShape);
  const [started, setStarted] = useState(false);

  function play() {
    setStarted(true);
    // The play button disappears, so the keyboard position moves to the film.
    filmRef.current?.focus();
    // If the browser refuses, its own controls are now visible to try again.
    filmRef.current?.play().catch(() => undefined);
  }

  return (
    <section className="fa-lives-film" aria-labelledby="lives-film-title">
      <div className="fa-lives-film__copy">
        <h2 id="lives-film-title">{film.title}</h2>
        <p>{film.lead}</p>
        <Link className="ti-button ti-button--primary" to="/guest">
          {film.link}
        </Link>
      </div>
      <div className={`fa-lives-film__video is-${shape}`}>
        <video
          ref={filmRef}
          src={`/lives-film/${shape}.mp4`}
          poster={`/lives-film/${shape}.jpg`}
          preload="none"
          playsInline
          controls={started}
          tabIndex={started ? 0 : -1}
          aria-label={film.label}
        >
          <track kind="captions" src="/lives-film/fa.vtt" srcLang="fa" label="فارسی" />
        </video>
        {started ? null : (
          <button type="button" onClick={play}>
            <span className="fa-hero__play">
              <Play aria-hidden="true" />
            </span>
            {film.play}
          </button>
        )}
      </div>
    </section>
  );
}
