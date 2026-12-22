import { spellNumber } from "../lib/spellNumber";
import { channelCount, communityStats, communityYears } from "./communityData";
import type { PlatformId } from "./platforms";

export interface ImpactStat {
  value: string;
  label: string;
  detail: string;
  emphasis?: boolean;
  platform?: PlatformId;
  /** Read by screen readers on the platform link. */
  linkLabel?: string;
}

export interface ImpactContent {
  heading: {
    eyebrow: string;
    title: string;
    lead: string;
    topline: readonly string[];
  };
  stats: readonly ImpactStat[];
  note: (month: string) => string;
}

const years = communityYears();

export const impactHeading = {
  eyebrow: "Community reach",
  title: `${spellNumber(years)} years, ${spellNumber(channelCount).toLowerCase()} channels, one community.`,
  lead: "Follower, subscriber and view counts are public. Open a channel to check them.",
  topline: ["Trust over time", "Reach with depth", "Built by members"],
} as const;

export const impactStats: ImpactStat[] = [
  {
    value: `${years} years`,
    label: "of community building",
    detail: "Grown through lived experience and peer trust.",
    emphasis: true,
  },
  {
    value: communityStats.crossPlatformReach,
    label: "cross-platform reach",
    detail: "Followers on Telegram, YouTube, X, LinkedIn and Instagram combined.",
    emphasis: true,
  },
  {
    value: communityStats.telegramMembers,
    label: "Telegram reach",
    detail: "Group and channel combined, for daily conversation and support.",
    platform: "telegram",
  },
  {
    value: communityStats.youtubeSubscribers,
    label: "YouTube subscribers",
    detail: "Long-form interviews, Q&As, and live sessions.",
    platform: "youtube",
  },
  {
    value: communityStats.youtubeViews,
    label: "YouTube channel views",
    detail: "Sustained demand for practical, experience-led content.",
    platform: "youtube",
  },
  {
    value: communityStats.watchHours,
    label: "watch hours",
    detail: "Attention measured in depth, not only clicks.",
    platform: "youtube",
  },
  {
    value: communityStats.xFollowers,
    label: "X / Twitter reach",
    detail: "Public conversations and shared opportunities.",
    platform: "x",
  },
  {
    value: communityStats.linkedinFollowers,
    label: "LinkedIn reach",
    detail: "Professional stories and community updates.",
    platform: "linkedin",
  },
];

export const impactNote = (month: string) =>
  `Follower, subscriber and view counts are from ${month}. All figures are approximate. People who follow more than one channel are counted once for each.`;

export const impactContent: ImpactContent = {
  heading: impactHeading,
  stats: impactStats,
  note: impactNote,
};
