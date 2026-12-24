import { hero, joinHref } from "./content";

export function JoinButton() {
  return (
    <a className="ti-button fa-home__join" href={joinHref}>
      {hero.join}
    </a>
  );
}
