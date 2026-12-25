import youtubeEvents from "./youtube-events.json";

/** An entry in youtube-events.json, which scripts/fetch-upcoming-lives.mjs writes. */
interface YouTubeEvent {
  videoId: string;
  title: string;
  description: string;
  scheduledStart: string | null;
  thumbnailUrl: string | null;
  youtubeUrl: string;
  /** Added by hand when people register somewhere other than YouTube. */
  registrationUrl?: string;
}

export type LiveEvent = YouTubeEvent & { scheduledStart: string };

/** A live stays on the homepage this long after it starts. */
const SHOWN_AFTER_START = 2 * 60 * 60 * 1000;

/** Lives that are planned or have just started, the earliest one first. */
export const events: LiveEvent[] = (youtubeEvents as YouTubeEvent[])
  .filter((event): event is LiveEvent => event.scheduledStart !== null)
  .filter((event) => new Date(event.scheduledStart).getTime() + SHOWN_AFTER_START > Date.now())
  .sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime());
