import {
  communityDescription,
  communityYears,
  englishSiteUrl,
  persianCommunityTagline,
  persianSiteUrl,
  socialProfiles,
  telegramChannelProfile,
} from "../../content/communityData.ts";
import { partnersPath } from "../../partners/content.ts";

export type FooterLocale = "en" | "fa";
export type FooterDirection = "ltr" | "rtl";
export type FooterPlatformId = keyof typeof socialProfiles;

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterChannel extends FooterLink {
  id: string;
  platform: FooterPlatformId;
  handle: string;
}

export interface CommunityFooterContent {
  locale: FooterLocale;
  direction: FooterDirection;
  brandName: string;
  description: string;
  promise: string;
  siteLabel: string;
  site: FooterLink[];
  channelsLabel: string;
  backToTopLabel: string;
  homeHref: string;
  language: FooterLink & {
    hint: string;
    locale: FooterLocale;
    direction: FooterDirection;
  };
  partners: FooterLink;
  channels: FooterChannel[];
}

interface FooterChannelDefinition {
  id: string;
  platform: FooterPlatformId;
  labels: Record<FooterLocale, string>;
  href: string;
  handle: string;
}

const channelDefinitions: FooterChannelDefinition[] = [
  {
    id: "telegram-group",
    platform: "telegram",
    labels: { en: "Telegram group", fa: "گروه تلگرام" },
    href: socialProfiles.telegram.url,
    handle: socialProfiles.telegram.handle,
  },
  {
    id: "telegram-channel",
    platform: "telegram",
    labels: { en: "Telegram channel", fa: "کانال تلگرام" },
    href: telegramChannelProfile.url,
    handle: telegramChannelProfile.handle,
  },
  {
    id: "youtube",
    platform: "youtube",
    labels: { en: "YouTube", fa: "یوتیوب" },
    ...socialProfiles.youtube,
    href: socialProfiles.youtube.url,
  },
  {
    id: "x",
    platform: "x",
    labels: { en: "X", fa: "ایکس" },
    ...socialProfiles.x,
    href: socialProfiles.x.url,
  },
  {
    id: "linkedin",
    platform: "linkedin",
    labels: { en: "LinkedIn", fa: "لینکدین" },
    ...socialProfiles.linkedin,
    href: socialProfiles.linkedin.url,
  },
  {
    id: "instagram",
    platform: "instagram",
    labels: { en: "Instagram", fa: "اینستاگرام" },
    ...socialProfiles.instagram,
    href: socialProfiles.instagram.url,
  },
  {
    id: "github",
    platform: "github",
    labels: { en: "GitHub", fa: "گیت‌هاب" },
    ...socialProfiles.github,
    href: socialProfiles.github.url,
  },
];

function footerChannels(locale: FooterLocale): FooterChannel[] {
  return channelDefinitions.map(({ labels, ...channel }) => ({
    ...channel,
    label: labels[locale],
  }));
}

const persianNumber = new Intl.NumberFormat("fa-IR");

export const communityFooterContent: Record<FooterLocale, CommunityFooterContent> = {
  en: {
    locale: "en",
    direction: "ltr",
    brandName: "Tech Immigrants",
    description: communityDescription,
    promise: "Powered by community.",
    siteLabel: "Site",
    site: [
      { label: "How it works", href: `${englishSiteUrl}#how-it-works` },
      { label: "Channels", href: `${englishSiteUrl}#community` },
      { label: "Member survey", href: "/survey" },
      { label: "Be a guest", href: "/en/guest" },
      { label: "Join", href: "/en/join" },
    ],
    channelsLabel: "Channels",
    backToTopLabel: "Tech Immigrants, back to the top",
    homeHref: "#top",
    language: {
      label: "فارسی",
      hint: "Persian site",
      href: persianSiteUrl,
      locale: "fa",
      direction: "rtl",
    },
    partners: { label: "Partner with us", href: partnersPath.en },
    channels: footerChannels("en"),
  },
  fa: {
    locale: "fa",
    direction: "rtl",
    brandName: "تک ایمیگرنتس",
    description: `تک ایمیگرنتس ${persianNumber.format(communityYears())} ساله که داوطلبانه می‌چرخه. توی لایوها، آدم‌ها از کار، مصاحبه و زندگی بعد از مهاجرت می‌گن.`,
    promise: persianCommunityTagline,
    siteLabel: "سایت",
    site: [
      { label: "لایوها", href: "/fa/lives" },
      { label: "منابع", href: "/fa/resources" },
      { label: "جامعه", href: "/fa/community" },
      { label: "نظرسنجی اعضا", href: "/fa/survey" },
      { label: "مهمون لایو شو", href: "/fa/guest" },
      { label: "عضو شو", href: "/fa/join" },
    ],
    channelsLabel: "کانال‌ها",
    backToTopLabel: "تک ایمیگرنتس، بازگشت به بالای صفحه",
    homeHref: "#top",
    language: {
      label: "English",
      hint: "وب‌سایت انگلیسی",
      href: englishSiteUrl,
      locale: "en",
      direction: "ltr",
    },
    partners: { label: "همکاری و اسپانسری", href: partnersPath.fa },
    channels: footerChannels("fa"),
  },
};
