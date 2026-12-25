import { joinPath } from "../join/content.ts";

/** Text of /fa/resources. The articles on it come from the blog folder. */
export const resourcesPage = {
  title: "چیزهایی که به کارت میان",
  lead: "چک‌لیست، مقاله و ابزارهای رایگان برای رزومه، مصاحبه و مهاجرت.",
  checklist: {
    title: "چک‌لیست رزومه",
    body: "رزومه‌ت رو قبل از فرستادن مرور کن. همین که عضو بشی، می‌گیریش.",
    link: "عضو شو و بگیرش",
    href: joinPath.fa,
  },
  articles: { title: "مقاله", link: "مقاله رو بخون" },
  tools: {
    title: "ابزارهایی که اعضا ساختن",
    link: "توی گیت‌هاب ببین",
    all: "همه‌ی پروژه‌ها توی گیت‌هاب",
    items: [
      {
        name: "cv-builder",
        body: "آگهی شغلی رو بده و رزومه‌ی متناسب با همون رو بگیر. رایگان و متن‌باز.",
      },
      {
        name: "awesome-tech-immigration",
        body: "منابع رزومه، مصاحبه، ویزا و سایت‌های کاریابی، یک‌جا.",
      },
    ],
  },
} as const;
