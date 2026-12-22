import {
  channelCount,
  communityStats,
  communityYears,
  persianCommunityStats,
  persianCommunityTagline,
  socialProfiles,
  statsCountedOn,
} from "@/content/communityData";
import { mentors } from "@/data/mentors";
import type { HeroContent } from "@/english/content/hero";
import type { ImpactContent } from "@/english/content/metrics";
import type { NavItem } from "@/english/content/navigation";
import type { Platform } from "@/english/content/platforms";

const persianNumber = new Intl.NumberFormat("fa-IR");
const persianChannelCount = `${persianNumber.format(channelCount)} کانال`;
const persianYears = `${persianNumber.format(communityYears())} سال`;

export const persianInstitutionalBrand = {
  href: "/fa/",
  hint: persianCommunityTagline,
  label: "تک ایمیگرنتس، بازگشت به صفحه اصلی",
  name: "تک ایمیگرنتس",
} as const;

export const persianInstitutionalNavigation: readonly NavItem[] = [
  { label: "مصاحبه‌ها", href: "/fa/#interviews" },
  ...(mentors.length > 0 ? [{ label: "منتورها", href: "/fa/#mentors" }] : []),
  { label: "بلاگ", href: "/fa/blog" },
  { label: "منابع", href: "/fa/#resources" },
  { label: "جامعه", href: "/fa/#community" },
];

export const persianHeroContent: HeroContent = {
  status: `بیش از ${persianCommunityStats.crossPlatformReach} دنبال‌کننده در ${persianChannelCount}`,
  headingLead: "تجربه‌های مهاجرت در دنیای تکنولوژی،",
  headingRest: "از زبان",
  headingEmphasis: "ایرانیان مهاجر",
  lead:
    "تک ایمیگرنتس یک جامعه داوطلبانه است که با مصاحبه از ایرانیان شاغل در صنعت تکنولوژی در کشورهای مختلف، تجربیات واقعی مهاجرت و کار رو با شما به اشتراک می‌ذاره.",
  actions: {
    telegram: {
      label: "عضویت در گروه تلگرام",
      href: socialProfiles.telegram.url,
    },
    youtube: {
      label: "تماشای مصاحبه‌ها",
      href: "#interviews",
    },
  },
  trust: ["داوطلب‌محور", "فارسی‌زبان", "بر پایه تجربه اعضا"],
  board: {
    title: "کانال‌های جامعه",
    total: communityStats.crossPlatformReach,
    totalLabel: "مجموع دسترسی",
    note: "رشد از دل گفت‌وگوهای مفید.",
  },
};

export const persianPlatforms: readonly Platform[] = [
  {
    id: "telegram",
    name: "تلگرام",
    metric: communityStats.telegramMembers,
    metricLabel: "گروه و کانال",
    ...socialProfiles.telegram,
    href: socialProfiles.telegram.url,
  },
  {
    id: "youtube",
    name: "یوتیوب",
    metric: communityStats.youtubeSubscribers,
    metricLabel: "مشترک",
    ...socialProfiles.youtube,
    href: socialProfiles.youtube.url,
  },
  {
    id: "x",
    name: "ایکس",
    metric: communityStats.xFollowers,
    metricLabel: "دنبال‌کننده",
    ...socialProfiles.x,
    href: socialProfiles.x.url,
  },
  {
    id: "linkedin",
    name: "لینکدین",
    metric: communityStats.linkedinFollowers,
    metricLabel: "دنبال‌کننده",
    ...socialProfiles.linkedin,
    href: socialProfiles.linkedin.url,
  },
  {
    id: "instagram",
    name: "اینستاگرام",
    metric: communityStats.instagramFollowers,
    metricLabel: "دنبال‌کننده",
    ...socialProfiles.instagram,
    href: socialProfiles.instagram.url,
  },
  {
    id: "github",
    name: "گیت‌هاب",
    ...socialProfiles.github,
    href: socialProfiles.github.url,
  },
];

export const persianImpactContent: ImpactContent = {
  heading: {
    eyebrow: "آمار جامعه",
    title: `${persianYears}، ${persianChannelCount}، یک جامعه.`,
    lead: "تعداد دنبال‌کننده‌ها، مشترک‌ها و بازدیدها عمومیه. هر کانال رو باز کنید و خودتون ببینید.",
    topline: ["اعتماد در گذر زمان", "دسترسی همراه با عمق", "ساخته‌شده به دست اعضا"],
  },
  stats: [
    {
      value: persianYears,
      label: "ساختن جامعه",
      detail: "رشد با تجربه‌های واقعی و اعتماد اعضا به هم.",
      emphasis: true,
    },
    {
      value: communityStats.crossPlatformReach,
      label: "مجموع دسترسی",
      detail: "مجموع دنبال‌کننده‌های تلگرام، یوتیوب، ایکس، لینکدین و اینستاگرام.",
      emphasis: true,
    },
    {
      value: communityStats.telegramMembers,
      label: "دنبال‌کننده تلگرام",
      detail: "گروه و کانال با هم، برای گفت‌وگو و کمک روزانه.",
      platform: "telegram",
      linkLabel: "باز کردن تلگرام",
    },
    {
      value: communityStats.youtubeSubscribers,
      label: "مشترک یوتیوب",
      detail: "مصاحبه‌های بلند، پرسش و پاسخ و لایو.",
      platform: "youtube",
      linkLabel: "باز کردن یوتیوب",
    },
    {
      value: communityStats.youtubeViews,
      label: "بازدید کانال یوتیوب",
      detail: "نیاز همیشگی به محتوای کاربردی و تجربه‌محور.",
      platform: "youtube",
      linkLabel: "باز کردن یوتیوب",
    },
    {
      value: communityStats.watchHours,
      label: "ساعت تماشا",
      detail: "توجهی که با عمق سنجیده می‌شه، نه فقط با کلیک.",
      platform: "youtube",
      linkLabel: "باز کردن یوتیوب",
    },
    {
      value: communityStats.xFollowers,
      label: "دنبال‌کننده ایکس",
      detail: "گفت‌وگوهای عمومی و به اشتراک گذاشتن فرصت‌ها.",
      platform: "x",
      linkLabel: "باز کردن ایکس",
    },
    {
      value: communityStats.linkedinFollowers,
      label: "دنبال‌کننده لینکدین",
      detail: "داستان‌های حرفه‌ای و خبرهای جامعه.",
      platform: "linkedin",
      linkLabel: "باز کردن لینکدین",
    },
  ],
  note: (month) =>
    `آمار دنبال‌کننده‌ها، مشترک‌ها و بازدیدها: ${month}. همه عددها تقریبی هستن و کسی که چند کانال رو دنبال می‌کنه، برای هر کدوم یک بار شمرده شده.`,
};

export const persianTickerTopics = [
  "رزومه‌ای که دیده می‌شود",
  "مصاحبه‌ها",
  "ویزا و مدارک",
  "جابه‌جایی",
  "حقوق و پیشنهادها",
  "۹۰ روز اول",
  "شبکه‌سازی حرفه‌ای",
  "ابزارهای متن‌باز",
  "کارگاه‌ها",
] as const;

export const persianStatsMonth = new Intl.DateTimeFormat("fa-IR-u-ca-gregory", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(statsCountedOn);
