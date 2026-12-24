import { communityDescription, englishSiteUrl, persianSiteUrl, socialProfiles } from "./communityData";

export const siteLinks = {
  english: englishSiteUrl,
  persian: persianSiteUrl,
  telegram: socialProfiles.telegram.url,
  youtube: socialProfiles.youtube.url,
  linkedin: socialProfiles.linkedin.url,
  x: socialProfiles.x.url,
  instagram: socialProfiles.instagram.url,
  github: socialProfiles.github.url,
} as const;

export const brand = {
  name: "Tech Immigrants",
  logo: "/brand-mark.png",
  tagline: "Community across borders",
  description: communityDescription,
  promise: "Powered by community.",
  persianLabel: "فارسی",
  persianHint: "Persian site",
} as const;
