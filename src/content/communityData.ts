/** The day the YouTube channel was created. */
export const COMMUNITY_FOUNDED_ON = new Date("2020-11-04T00:00:00Z");

export const persianCommunityTagline = "جامعه‌ای فراتر از مرزها";

export const socialProfiles = {
  telegram: { url: "https://t.me/techimmigrants", handle: "@techimmigrants" },
  youtube: { url: "https://youtube.com/@techimmigrants", handle: "@techimmigrants" },
  x: { url: "https://x.com/tech_immigrants", handle: "@tech_immigrants" },
  linkedin: {
    url: "https://www.linkedin.com/company/techimmigrants",
    handle: "techimmigrants",
  },
  instagram: { url: "https://www.instagram.com/techimmigrant", handle: "@techimmigrant" },
  github: { url: "https://github.com/TechImmigrants", handle: "TechImmigrants" },
} as const;

export const telegramChannelProfile = {
  url: "https://t.me/Tech_Immigrants",
  handle: "@Tech_Immigrants",
} as const;

/**
 * Update the date and every figure below together, then the copies that code
 * cannot reach: index.html, fa/index.html and public/og-image-en.jpg.
 */
export const statsCountedOn = new Date("2026-12-22T00:00:00Z");

export const communityStats = {
  crossPlatformReach: "65K",
  /** Group and channel combined. */
  telegramMembers: "26K+",
  youtubeSubscribers: "10.7K",
  youtubeViews: "425K+",
  /** Only visible in YouTube Studio. Not updated since August 2026. */
  watchHours: "70K+",
  xFollowers: "10.7K",
  linkedinFollowers: "9.4K",
  instagramFollowers: "7.4K",
  conversationsStudied: "~200K",
} as const;

export const persianCommunityStats = {
  crossPlatformReach: "۶۵ هزار",
  telegramGroupMembers: "۱۷ هزار",
  youtubeVideos: "۲۴۰",
} as const;

export const communityDescription = `A volunteer-run community for Persian speakers in tech, with ${communityStats.crossPlatformReach} followers. Real experience on CVs, interviews, visas, relocation, and life after the move.`;

/** Each language has its own homepage address. functions/_middleware.ts sends "/" to the Persian one. */
export const persianSiteUrl = "/fa/";
export const englishSiteUrl = "/en/";

export function communityYears(now: Date = new Date()) {
  const anniversary = new Date(COMMUNITY_FOUNDED_ON);
  anniversary.setUTCFullYear(now.getUTCFullYear());
  const years = now.getUTCFullYear() - COMMUNITY_FOUNDED_ON.getUTCFullYear();
  return Math.max(1, now < anniversary ? years - 1 : years);
}

export const channelCount = Object.keys(socialProfiles).length;
