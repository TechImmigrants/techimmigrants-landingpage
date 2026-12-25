import { siteLinks } from "./site";

export type InvitationKind = "join" | "survey" | "telegram" | "youtube";

export interface InvitationCard {
  id: InvitationKind;
  overline: string;
  title: string;
  href: string;
  primary?: boolean;
}

export const invitationHeading = {
  eyebrow: "Start where it helps most",
  title: "The community is already talking.",
  lead: "Ask a question while it is still fresh, or sit with the full story from someone who has already made the move.",
} as const;

export const invitationCards: InvitationCard[] = [
  {
    id: "join",
    overline: "Newsletter, events and opportunities",
    title: "Join by email",
    href: "/en/join",
    primary: true,
  },
  {
    id: "survey",
    overline: "Member survey, 2 minutes",
    title: "Tell us what would help you",
    href: "/survey",
  },
  {
    id: "telegram",
    overline: "Real-time community",
    title: "Join on Telegram",
    href: siteLinks.telegram,
  },
  {
    id: "youtube",
    overline: "Interviews and live sessions",
    title: "Watch on YouTube",
    href: siteLinks.youtube,
  },
];
