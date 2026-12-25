import { inPersian, photoUrl } from "./format";
import { livesPath, livesTeaser } from "./content";

export function LivesTeaser() {
  return (
    <section className="fa-home__section ti-shell" aria-labelledby="lives-title">
      <h2 id="lives-title">{livesTeaser.title}</h2>
      <p>{livesTeaser.lead}</p>
      <ul className="fa-lives-teaser">
        {livesTeaser.countries.map(({ code, name, guests, faces }) => (
          <li key={code}>
            <a href={`${livesPath}?country=${code}`}>
              <span className="fa-lives-teaser__faces">
                {faces.map((id) => (
                  <img key={id} src={photoUrl(id)} alt="" width={56} height={56} loading="lazy" />
                ))}
              </span>
              <span>
                <b>{name}</b> {inPersian(guests)} مهمون
              </span>
            </a>
          </li>
        ))}
      </ul>
      <a className="fa-home__link" href={livesPath}>
        {livesTeaser.link}
      </a>
    </section>
  );
}
