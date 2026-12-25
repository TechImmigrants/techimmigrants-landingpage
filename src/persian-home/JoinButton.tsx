import { hero, joinHref } from "./content";

export function JoinButton() {
  return (
    <a className="ti-button ti-button--join fa-home__join" href={joinHref}>
      {hero.join}
    </a>
  );
}
