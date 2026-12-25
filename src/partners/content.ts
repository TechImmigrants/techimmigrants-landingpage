import { communityStats, communityYears, persianCommunityStats } from "../content/communityData.ts";
import { guestTotals } from "../lives/content.ts";
import { inPersian } from "../lives/format.ts";
import type { ResultField } from "../member-survey/results.ts";
import { atLeast } from "../persian-home/content.ts";

export type PartnersLocale = "en" | "fa";

export const partnersPath: Record<PartnersLocale, string> = {
  en: "/en/partners",
  fa: "/fa/partners",
};
/** The address to share with companies. functions/_middleware.ts sends it to the English page. */
export const partnersShortPath = "/partners";
export const partnersEmail = "sahar@techimmigrants.com";

interface Item {
  title: string;
  body: string;
}

interface PartnersContent {
  pageTitle: string;
  title: string;
  lead: string;
  email: string;
  emailSubject: string;
  emailHint: string;
  reach: { title: string; facts: [value: string, label: string][]; note: string };
  channels: { telegram: string; youtube: string; x: string; linkedin: string; instagram: string };
  ideas: { title: string; items: Item[] };
  principles: { title: string; items: Item[] };
  closing: Item;
  survey: {
    title: string;
    note: (answers: string, minGroup: string) => string;
    undisclosed: string;
    charts: Record<ResultField, string>;
  };
}

const en: PartnersContent = {
  pageTitle: "Partner with us | Tech Immigrants",
  title: "Reach Persian speakers building tech careers abroad",
  lead: `Tech Immigrants has been volunteer-run for ${communityYears()} years. People come to us for first-hand experience with CVs, interviews, visas and life after the move.`,
  email: "Email us about a partnership",
  emailSubject: "Partnership with Tech Immigrants",
  emailHint: "Tell us who you are and what you have in mind. It goes straight to Sahar, who runs Tech Immigrants:",
  reach: {
    title: "Who you'd reach",
    facts: [
      [communityStats.crossPlatformReach, "followers across our channels"],
      [`${atLeast.interviews}+`, "live interviews and webinars"],
      [String(guestTotals.guests), "guests so far"],
      [String(guestTotals.countries), "countries our guests live in"],
    ],
    note: "Follower numbers are approximate, and some people follow us on more than one channel.",
  },
  channels: {
    telegram: "Telegram",
    youtube: "YouTube",
    x: "X",
    linkedin: "LinkedIn",
    instagram: "Instagram",
  },
  ideas: {
    title: "What we could do together",
    items: [
      {
        title: "Sponsor a live",
        body: "Support an interview with someone who has made the move, and be introduced as its sponsor.",
      },
      {
        title: "Run a webinar with us",
        body: "Your team teaches something our members can use, and answers their questions live.",
      },
      {
        title: "Share your job openings",
        body: "Especially if you hire from abroad and help with the visa.",
      },
      {
        title: "Support the newsletter",
        body: "Help us send members the practical notes and files that come out of our lives.",
      },
    ],
  },
  principles: {
    title: "How we work with partners",
    items: [
      { title: "It has to help members", body: "We say yes to things they can use on their way to a job or a new country." },
      { title: "Sponsored means labelled", body: "Members always see who is behind a sponsored live, post or email." },
      { title: "Members come to you", body: "We share your offer, and whoever is interested contacts you directly." },
    ],
  },
  closing: {
    title: "Have something in mind?",
    body: "It doesn't have to be on this list.",
  },
  survey: {
    title: "Who they are",
    note: (answers, minGroup) =>
      `From ${answers}+ members who chose to answer our survey. They may not represent every follower. Groups smaller than ${minGroup} are left out, and people could pick several answers to some questions.`,
    undisclosed: "Undisclosed",
    charts: {
      country: "Where they live",
      stage: "Where they are with moving",
      role: "What they do",
      experience: "Years in tech",
      workplace: "Where they work",
      equipment: "Who chooses their equipment",
      gear: "What they plan to buy in the next 12 months",
      help: "What would help them most",
      channels: "Where they follow us",
    },
  },
};

const fa: PartnersContent = {
  pageTitle: "همکاری و اسپانسری | تک ایمیگرنتس",
  title: "شرکتتون رو به فارسی‌زبان‌های تکنولوژی معرفی کنید",
  lead: `تک ایمیگرنتس ${inPersian(communityYears())} ساله که داوطلبانه می‌چرخه. آدم‌ها برای تجربه‌ی واقعی از رزومه، مصاحبه، ویزا و زندگی بعد از مهاجرت میان اینجا.`,
  email: "برای همکاری ایمیل بزنید",
  emailSubject: "همکاری با تک ایمیگرنتس",
  emailHint: "بگید از کدوم شرکتید و چی توی ذهنتونه. ایمیل مستقیم به سحر می‌رسه که تک ایمیگرنتس رو می‌گردونه:",
  reach: {
    title: "به کی می‌رسید؟",
    facts: [
      [persianCommunityStats.crossPlatformReach, "دنبال‌کننده توی همه‌ی کانال‌ها"],
      [`بیش از ${inPersian(atLeast.interviews)}`, "لایو و وبینار"],
      [inPersian(guestTotals.guests), "مهمون تا امروز"],
      [inPersian(guestTotals.countries), "کشور محل زندگی مهمون‌ها"],
    ],
    note: "تعداد دنبال‌کننده‌ها تقریبیه و بعضی‌ها ما رو توی چند کانال دنبال می‌کنن.",
  },
  channels: {
    telegram: "تلگرام",
    youtube: "یوتیوب",
    x: "ایکس",
    linkedin: "لینکدین",
    instagram: "اینستاگرام",
  },
  ideas: {
    title: "با هم چی کار می‌تونیم بکنیم؟",
    items: [
      {
        title: "اسپانسر یه لایو بشید",
        body: "از مصاحبه با کسی که مهاجرت کرده حمایت کنید و به اسم اسپانسر همون لایو معرفی بشید.",
      },
      {
        title: "با هم وبینار بذاریم",
        body: "تیمتون یه چیز به‌دردبخور به اعضا یاد بده و همون‌جا به سؤال‌هاشون جواب بده.",
      },
      {
        title: "فرصت شغلی‌تون رو معرفی کنید",
        body: "مخصوصاً اگه از خارج از کشورتون نیرو می‌گیرید و برای ویزا کمک می‌کنید.",
      },
      {
        title: "از خبرنامه حمایت کنید",
        body: "کمک کنید نکته‌ها و فایل‌های کاربردی لایوها رو برای اعضا بفرستیم.",
      },
    ],
  },
  principles: {
    title: "چطور با پارتنرها کار می‌کنیم؟",
    items: [
      { title: "باید به درد اعضا بخوره", body: "به چیزی بله می‌گیم که توی راه کار یا مهاجرت کمکشون کنه." },
      { title: "اسپانسری همیشه معلومه", body: "اعضا همیشه می‌بینن پشت هر لایو، پست یا ایمیل اسپانسری کیه." },
      { title: "اعضا خودشون سراغتون میان", body: "پیشنهادتون رو معرفی می‌کنیم و هر کی بخواد، مستقیم با شما تماس می‌گیره." },
    ],
  },
  closing: {
    title: "ایده‌ی دیگه‌ای دارید؟",
    body: "لازم نیست حتماً توی این لیست باشه.",
  },
  survey: {
    title: "اعضا کی هستن؟",
    note: (answers, minGroup) =>
      `از جواب بیش از ${answers} عضوی که توی نظرسنجی شرکت کردن. شاید نماینده‌ی همه‌ی دنبال‌کننده‌ها نباشن. گروه‌های کوچیک‌تر از ${minGroup} نفر رو نشون نمی‌دیم و بعضی سؤال‌ها چند جواب داشتن.`,
    undisclosed: "نگفته",
    charts: {
      country: "کجا زندگی می‌کنن",
      stage: "کجای راه مهاجرتن",
      role: "کارشون چیه",
      experience: "چند سال سابقه دارن",
      workplace: "کجا کار می‌کنن",
      equipment: "وسایل کارشون رو کی انتخاب می‌کنه",
      gear: "توی ۱۲ ماه آینده چی می‌خوان بخرن",
      help: "چی بیشتر کمکشون می‌کنه",
      channels: "ما رو کجا دنبال می‌کنن",
    },
  },
};

export const partnersContent: Record<PartnersLocale, PartnersContent> = { en, fa };
