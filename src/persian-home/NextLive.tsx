import { externalLinkProps } from "@/english/lib/externalLink";
import { events } from "@/data/events";

const tehranTime = (options: Intl.DateTimeFormatOptions, date: Date) =>
  new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", ...options }).format(date);

/** The next event only. Nothing is shown when none is planned. */
export function NextLive() {
  const event = events[0];
  if (!event) return null;

  const start = new Date(event.scheduledStart);
  const weekday = tehranTime({ weekday: "long" }, start);
  const day = tehranTime({ day: "numeric", month: "long" }, start);
  const time = tehranTime({ hour: "2-digit", minute: "2-digit" }, start);
  const href = event.registrationUrl ?? event.youtubeUrl;

  return (
    <section className="fa-live ti-surface--inverse" id="lives" aria-labelledby="live-title">
      <div className="fa-live__inner ti-shell">
        {event.thumbnailUrl ? (
          <img src={event.thumbnailUrl} alt="" width={560} height={315} loading="lazy" />
        ) : null}
        <div>
          <time dateTime={event.scheduledStart}>
            {weekday} {day}، ساعت {time} به وقت ایران
          </time>
          <h2 id="live-title">{event.title}</h2>
          <p>{event.description}</p>
          <a className="ti-button fa-home__join" href={href} {...externalLinkProps(href)}>
            {event.registrationUrl ? "توی لایو ثبت‌نام کن" : "لایو رو توی یوتیوب ببین"}
          </a>
        </div>
      </div>
    </section>
  );
}
