import { FileText } from "lucide-react";
import { ActionButton } from "@/english/components/ActionButton";
import { bot, botSectionId, botUrl } from "./content";

export function ResumeBot() {
  const { example } = bot;

  return (
    <section className="fa-bot" id={botSectionId} aria-labelledby="bot-title">
      <div className="fa-bot__inner ti-shell">
        <div>
          <small className="ti-badge">{bot.badge}</small>
          <h2 id="bot-title">{bot.title}</h2>
          <p>{bot.lead}</p>
          <ActionButton href={botUrl} platform="telegram">
            {bot.open}
          </ActionButton>
          <small className="fa-bot__note">{bot.note}</small>
        </div>

        <figure className="fa-bot__chat">
          <figcaption>{example.caption}</figcaption>
          <p className="fa-bot__file">
            <FileText aria-hidden="true" />
            <bdi>{example.file}</bdi>
          </p>
          <div className="fa-bot__answer">
            <b>
              <bdi>{example.name}</bdi>
            </b>
            {example.answer.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </figure>
      </div>
    </section>
  );
}
