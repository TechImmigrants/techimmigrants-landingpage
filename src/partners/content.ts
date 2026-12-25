import { communityStats, communityYears, persianCommunityStats } from "../content/communityData.ts";
import { guestTotals } from "../lives/content.ts";
import { inPersian } from "../lives/format.ts";
import type { ResultField } from "../member-survey/results.ts";
import type { SendFailure } from "../lib/sendForm.ts";
import { atLeast } from "../persian-home/content.ts";
import type { PartnerField, PartnershipKind } from "./schema.ts";

export type PartnersLocale = "en" | "fa";

export const partnersPath: Record<PartnersLocale, string> = {
  en: "/en/partners",
  fa: "/fa/partners",
};
export const partnersEmail = "sahar@techimmigrants.com";

interface Item {
  title: string;
  body: string;
}

interface PartnersContent {
  title: string;
  lead: string;
  /** The button at the top, which leads to the form. */
  start: string;
  emailSubject: string;
  reach: { title: string; facts: [value: string, label: string][]; note: string };
  channels: { telegram: string; youtube: string; x: string; linkedin: string; instagram: string };
  /** Also the choices in the form. */
  ideas: { title: string; items: Record<PartnershipKind, Item> };
  principles: { title: string; items: Item[] };
  form: {
    title: string;
    lead: string;
    labels: Record<PartnerField, string>;
    kindsHint: string;
    other: string;
    messageHint: string;
    optional: string;
    submit: string;
    submitting: string;
    privacy: string;
    byEmail: string;
    errors: Record<PartnerField | SendFailure, string>;
    thanks: Item;
  };
  survey: {
    title: string;
    note: (answers: string, minGroup: string) => string;
    undisclosed: string;
    charts: Record<ResultField, string>;
  };
}

const en: PartnersContent = {
  title: "Reach Persian speakers building tech careers abroad",
  lead: `Tech Immigrants has been volunteer-run for ${communityYears()} years. People come to us for first-hand experience with CVs, interviews, visas and life after the move.`,
  start: "Fill in the partnership form",
  emailSubject: "Partnership with Tech Immigrants",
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
    items: {
      live: {
        title: "Sponsor a live",
        body: "Support an interview with someone who has made the move, and be introduced as its sponsor.",
      },
      webinar: {
        title: "Run a webinar with us",
        body: "Your team teaches something our members can use, and answers their questions live.",
      },
      guest: {
        title: "Join a live as a guest",
        body: "Someone from your team talks about how you hire or what working with you is like.",
      },
      jobs: {
        title: "Share your job openings",
        body: "Especially if you hire from abroad and help with the visa.",
      },
      promotion: {
        title: "Advertise on our channels",
        body: "We introduce your product or service in a post marked as an ad.",
      },
      newsletter: {
        title: "Support the newsletter",
        body: "Help us send members the practical notes and files that come out of our lives.",
      },
      offer: {
        title: "Give members a discount",
        body: "A course, a tool or a service that helps them find a job or settle in.",
      },
      event: {
        title: "Plan an event together",
        body: "Online or in person, also with other communities.",
      },
    },
  },
  principles: {
    title: "How we work with partners",
    items: [
      { title: "It has to help members", body: "We say yes to things they can use on their way to a job or a new country." },
      { title: "Sponsored means labelled", body: "Members always see who is behind a sponsored live, post or email." },
      { title: "Members come to you", body: "We share your offer, and whoever is interested contacts you directly." },
    ],
  },
  form: {
    title: "Tell us what you have in mind",
    lead: "It takes about a minute and goes straight to Sahar, who runs Tech Immigrants.",
    labels: {
      kinds: "What are you interested in?",
      company: "Your company or community",
      name: "Your name",
      email: "Email",
      link: "Website or LinkedIn",
      message: "Anything you'd like to add?",
    },
    kindsHint: "Choose as many as you like",
    other: "Something else",
    messageHint: "For example, what you offer, when it would suit you, or a question.",
    optional: "Optional",
    submit: "Send",
    submitting: "Sending…",
    privacy:
      "Only the Tech Immigrants team sees this, and we use it only to talk about working together. It doesn't sign you up for the newsletter.",
    byEmail: "Prefer email, or want us to delete your request? Write to",
    errors: {
      kinds: "Choose at least one",
      company: "Enter the name of your company or community",
      name: "Enter your name",
      email: "Enter an email like name@example.com",
      link: "Enter an address like example.com",
      message: "Write a few words about your idea",
      failed: "That didn't work and your request wasn't sent. Please try again in a moment.",
      unanswered:
        "We didn't hear back in time, so we can't tell whether we got your request. It's still here, and it's fine to send it again.",
    },
    thanks: {
      title: "We got your request.",
      body: "Thank you. If it can help our members, we'll email you to talk it through.",
    },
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
      help: "What would help them most",
      channels: "Where they follow us",
    },
  },
};

const fa: PartnersContent = {
  title: "شرکتتون رو به فارسی‌زبان‌های تکنولوژی معرفی کنید",
  lead: `تک ایمیگرنتس ${inPersian(communityYears())} ساله که داوطلبانه می‌چرخه. آدم‌ها برای تجربه‌ی واقعی از رزومه، مصاحبه، ویزا و زندگی بعد از مهاجرت میان اینجا.`,
  start: "فرم همکاری رو پر کنید",
  emailSubject: "همکاری با تک ایمیگرنتس",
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
    items: {
      live: {
        title: "اسپانسر یه لایو بشید",
        body: "از مصاحبه با کسی که مهاجرت کرده حمایت کنید و به اسم اسپانسر همون لایو معرفی بشید.",
      },
      webinar: {
        title: "با هم وبینار بذاریم",
        body: "تیمتون یه چیز به‌دردبخور به اعضا یاد بده و همون‌جا به سؤال‌هاشون جواب بده.",
      },
      guest: {
        title: "مهمون یه لایو بشید",
        body: "یکی از تیمتون بیاد و بگه چطور استخدام می‌کنید یا کار کردن پیش شما چه‌جوریه.",
      },
      jobs: {
        title: "فرصت شغلی‌تون رو معرفی کنید",
        body: "مخصوصاً اگه از خارج از کشورتون نیرو می‌گیرید و برای ویزا کمک می‌کنید.",
      },
      promotion: {
        title: "توی کانال‌هامون تبلیغ کنید",
        body: "محصول یا خدمتتون رو توی یه پست معرفی می‌کنیم و می‌نویسیم که تبلیغه.",
      },
      newsletter: {
        title: "از خبرنامه حمایت کنید",
        body: "کمک کنید نکته‌ها و فایل‌های کاربردی لایوها رو برای اعضا بفرستیم.",
      },
      offer: {
        title: "به اعضا تخفیف بدید",
        body: "برای یه دوره، ابزار یا خدمتی که توی پیدا کردن کار یا جا افتادن کمکشون کنه.",
      },
      event: {
        title: "با هم رویداد بذاریم",
        body: "آنلاین یا حضوری، با کامیونیتی‌های دیگه هم می‌شه.",
      },
    },
  },
  principles: {
    title: "چطور با پارتنرها کار می‌کنیم؟",
    items: [
      { title: "باید به درد اعضا بخوره", body: "به چیزی بله می‌گیم که توی راه کار یا مهاجرت کمکشون کنه." },
      { title: "اسپانسری همیشه معلومه", body: "اعضا همیشه می‌بینن پشت هر لایو، پست یا ایمیل اسپانسری کیه." },
      { title: "اعضا خودشون سراغتون میان", body: "پیشنهادتون رو معرفی می‌کنیم و هر کی بخواد، مستقیم با شما تماس می‌گیره." },
    ],
  },
  form: {
    title: "بگید چی توی ذهنتونه",
    lead: "حدود یه دقیقه طول می‌کشه و مستقیم به سحر می‌رسه که تک ایمیگرنتس رو می‌گردونه.",
    labels: {
      kinds: "کدوم به کارتون میاد؟",
      company: "اسم شرکت یا کامیونیتی‌تون",
      name: "اسم خودتون",
      email: "ایمیل",
      link: "سایت یا لینکدین",
      message: "چیز دیگه‌ای هم هست که بخواید بگید؟",
    },
    kindsHint: "هر چند تا که خواستید",
    other: "یه ایده‌ی دیگه",
    messageHint: "مثلاً چی ارائه می‌دید، کی براتون خوبه یا چه سؤالی دارید.",
    optional: "اختیاری",
    submit: "بفرستید",
    submitting: "در حال ارسال…",
    privacy:
      "این‌ها رو فقط تیم تک ایمیگرنتس می‌بینه و فقط برای صحبت درباره‌ی همکاری استفاده می‌شه. عضو خبرنامه هم نمی‌شید.",
    byEmail: "با ایمیل راحت‌ترید یا می‌خواید درخواستتون رو پاک کنیم؟ بنویسید به",
    errors: {
      kinds: "حداقل یکی رو انتخاب کنید",
      company: "اسم شرکت یا کامیونیتی‌تون رو بنویسید",
      name: "اسمتون رو بنویسید",
      email: "ایمیل رو مثل name@example.com بنویسید",
      link: "آدرس رو مثل example.com بنویسید",
      message: "چند کلمه درباره‌ی ایده‌تون بنویسید",
      failed: "نشد و درخواستتون فرستاده نشد. لطفاً چند لحظه‌ی دیگه دوباره امتحان کنید.",
      unanswered:
        "سایت به‌موقع خبر نداد، پس معلوم نیست درخواستتون رسیده یا نه. هنوز همین‌جاست و اشکالی نداره دوباره بفرستید.",
    },
    thanks: {
      title: "درخواستتون رسید.",
      body: "ممنون! اگه به درد اعضا بخوره، بهتون ایمیل می‌زنیم تا درباره‌ش حرف بزنیم.",
    },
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
      help: "چی بیشتر کمکشون می‌کنه",
      channels: "ما رو کجا دنبال می‌کنن",
    },
  },
};

export const partnersContent: Record<PartnersLocale, PartnersContent> = { en, fa };
