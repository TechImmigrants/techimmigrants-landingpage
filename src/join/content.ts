import { checklistPath } from "../resume-checklist/content.ts";

export type JoinLocale = "en" | "fa";

const en = {
  pageTitle: "Join us | Tech Immigrants",
  title: "Join Tech Immigrants",
  lead: "Get our newsletter, events and opportunities by email.",
  email: "Email",
  country: "Which country do you live in?",
  optional: "Optional",
  countryPlaceholder: "Choose a country",
  commonCountries: "Common answers",
  allCountries: "All countries",
  // Update CONSENT_VERSION in schema.ts whenever this text changes, in either language.
  consent:
    "Email me the Tech Immigrants newsletter, events and opportunities. I can stop at any time.",
  privacy:
    "Emails are sent through Kit, and each one has an unsubscribe link. To have your email deleted, message us on",
  linkedin: "LinkedIn",
  submit: "Sign me up",
  submitting: "Sending…",
  errors: {
    email: "Enter an email like name@example.com",
    consent: "Tick this box so we can email you",
    failed: "That didn't work and you're not signed up yet. Please try again in a moment.",
  },
  survey: "Got 2 more minutes?",
  surveyLink: "Answer our member survey",
  thanks: {
    title: "You're on the list.",
    body: "We'll email you when there's a newsletter, event or opportunity. If you had already signed up, nothing changes.",
    confirmTitle: "One step left: confirm your email.",
    confirmBody:
      "Open the link in the email we just sent you. If you don't see it, check your spam folder. If you had already confirmed, you're all set.",
    telegram: "Join the Telegram group",
  },
};

export type JoinContent = typeof en & {
  /** What new members get right away. Only exists in Persian. */
  gift?: { promise: string; link: string; href: string };
};

const fa: JoinContent = {
  pageTitle: "عضو شو | تک ایمیگرنتس",
  title: "عضو تک ایمیگرنتس شو",
  lead: "خبرنامه، رویدادها و فرصت‌ها رو با ایمیل بگیر.",
  gift: {
    promise: "همین که عضو بشی، چک‌لیست رزومه رو هم می‌گیری.",
    link: "چک‌لیست رزومه رو باز کن",
    href: checklistPath,
  },
  email: "ایمیل",
  country: "توی کدوم کشور زندگی می‌کنی؟",
  optional: "اختیاری",
  countryPlaceholder: "یک کشور انتخاب کن",
  commonCountries: "جواب‌های رایج",
  allCountries: "همه‌ی کشورها",
  consent:
    "خبرنامه، رویدادها و فرصت‌های تک ایمیگرنتس رو برام ایمیل کنید. هر وقت بخوام می‌تونم لغوش کنم.",
  privacy: 
    "ایمیل‌ها با سرویس Kit فرستاده می‌شن و پایین هر کدوم لینک لغو عضویت هست. برای حذف ایمیلت به ما پیام بده:",
  linkedin: "لینکدین",
  submit: "عضو می‌شم",
  submitting: "در حال ارسال…",
  errors: {
    email: "ایمیل رو مثل name@example.com بنویس",
    consent: "این گزینه رو بزن تا بتونیم بهت ایمیل بزنیم",
    failed: "نشد و هنوز عضو نشدی. لطفاً چند لحظه‌ی دیگه دوباره امتحان کن.",
  },
  survey: "۲ دقیقه‌ی دیگه هم وقت داری؟",
  surveyLink: "توی نظرسنجی اعضا شرکت کن",
  thanks: {
    title: "عضو شدی.",
    body: "هر وقت خبرنامه، رویداد یا فرصتی باشه، بهت ایمیل می‌زنیم. اگه قبلاً عضو شده بودی، چیزی عوض نمی‌شه.",
    confirmTitle: "یه قدم مونده: ایمیلت رو تأیید کن.",
    confirmBody:
      "لینک توی ایمیلی که الان برات فرستادیم رو بزن. اگه پیداش نکردی، پوشه‌ی اسپم رو هم ببین. اگه قبلاً تأییدش کرده بودی، همه‌چی آماده‌ست.",
    telegram: "گروه تلگرام",
  },
};

export const joinContent: Record<JoinLocale, JoinContent> = { en, fa };
/** The short address we share. functions/_middleware.ts sends it to the Persian page. */
export const joinShortPath = "/join";
export const joinPath: Record<JoinLocale, string> = { en: "/en/join", fa: "/fa/join" };
