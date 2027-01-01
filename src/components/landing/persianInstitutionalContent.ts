import {
  channelCount,
  communityStats,
  communityYears,
  persianCommunityTagline,
  statsCountedOn,
} from "@/content/communityData";
import type { ImpactContent } from "@/english/content/metrics";
import type { NavItem } from "@/english/content/navigation";
import { bot, botHref } from "@/persian-home/content";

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
  { label: "لایوها", href: "/fa/lives" },
  { label: "منابع", href: "/fa/resources", covers: "/fa/blog/" },
  { label: "جامعه", href: "/fa/community" },
  { label: "مهمون لایو شو", href: "/fa/guest" },
  // A part of the homepage, not a page.
  { label: bot.menu, href: botHref, badge: bot.menuBadge },
];

export const persianInstitutionalJoin: NavItem = { label: "عضو شو", href: "/fa/join" };

export const persianImpactContent: ImpactContent = {
  heading: {
    eyebrow: "آمار جامعه",
    title: `${persianYears}، ${persianChannelCount}، یک جامعه.`,
    lead: "تعداد دنبال‌کننده‌ها، مشترک‌ها و بازدیدها عمومیه. هر کانال رو باز کن و خودت ببین.",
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
    `آمار دنبال‌کننده‌ها، مشترک‌ها و بازدیدها: ${month}. همه‌ی عددها تقریبی هستن و کسی که چند کانال رو دنبال می‌کنه، برای هر کدوم یک بار شمرده شده.`,
};

export const persianStatsMonth = new Intl.DateTimeFormat("fa-IR-u-ca-gregory", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(statsCountedOn);
