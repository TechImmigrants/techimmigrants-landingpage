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

/** Lives that haven't started yet, the next one first. */
export const events: LiveEvent[] = (youtubeEvents as YouTubeEvent[])
  .filter((event): event is LiveEvent => event.scheduledStart !== null)
  .filter((event) => new Date(event.scheduledStart) > new Date())
  .sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime());
