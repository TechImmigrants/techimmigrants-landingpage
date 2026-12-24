import { closing } from "./content";
import { JoinButton } from "./JoinButton";

export function JoinBand() {
  return (
    <section className="fa-closing ti-surface--inverse" aria-labelledby="join-title">
      <div className="fa-home__section ti-shell">
        <h2 id="join-title">{closing.title}</h2>
        <p>{closing.lead}</p>
        <JoinButton />
        <ul>
          {closing.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
