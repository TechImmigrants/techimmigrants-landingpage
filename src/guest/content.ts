import { atLeast } from "../persian-home/content.ts";

export type GuestLocale = "en" | "fa";

const persianNumber = new Intl.NumberFormat("fa-IR");

const en = {
  title: "Be our next live guest",
  lead: `People from more than ${atLeast.countries} countries have shared their story on our lives. If you've moved for a tech job, or you're on your way, yours can help someone too.`,
  facts: [
    "It's a live conversation on YouTube, and viewers ask questions.",
    "The recording stays on our channel.",
    "You don't need to be well known or have done it before.",
  ],
  name: "Your name",
  email: "Email",
  role: "What do you do?",
  roleHint: "Your job, and your company if you like",
  country: "Which country do you live in?",
  countryPlaceholder: "Choose a country",
  commonCountries: "Common answers",
  allCountries: "All countries",
  link: "LinkedIn or website",
  topic: "What would you like to talk about?",
  topicHint: "A few lines are enough. For example, how you found your job or what surprised you.",
  optional: "Optional",
  submit: "Send my request",
  submitting: "Sending…",
  privacy:
    "Only the Tech Immigrants team sees this, and we use it only for this request. It doesn't sign you up for the newsletter. To have it deleted, message us on",
  linkedin: "LinkedIn",
  errors: {
    name: "Enter your name",
    email: "Enter an email like name@example.com",
    role: "Tell us what you do",
    country: "Choose a country from the list",
    link: "Enter an address like linkedin.com/in/yourname",
    topic: "Write a few words about your topic",
    failed: "That didn't work and your request wasn't sent. Please try again in a moment.",
    unanswered:
      "We didn't hear back in time, so we can't tell whether we got your request. It's still here, and it's fine to send it again.",
  },
  thanks: {
    title: "We got your request.",
    body: "Thank you. If it fits our plans for the lives, we'll email you to arrange a time.",
    watch: "Watch past lives",
  },
};

export type GuestContent = typeof en;

const fa: GuestContent = {
  title: "مهمون لایو بعدی ما باش",
  lead: `تا حالا آدم‌هایی از بیش از ${persianNumber.format(atLeast.countries)} کشور توی لایوهای ما داستانشون رو گفتن. اگه با کار توی تکنولوژی مهاجرت کردی یا توی مسیرشی، تجربه‌ی تو هم به درد یکی می‌خوره.`,
  facts: [
    "یه گفت‌وگوی زنده توی یوتیوبه و بیننده‌ها سؤال می‌پرسن.",
    "ضبطش روی کانالمون می‌مونه.",
    "لازم نیست معروف باشی یا قبلاً لایو رفته باشی.",
  ],
  name: "اسمت",
  email: "ایمیل",
  role: "چه کاره‌ای؟",
  roleHint: "شغلت، و اگه خواستی اسم شرکتت",
  country: "توی کدوم کشور زندگی می‌کنی؟",
  countryPlaceholder: "یک کشور انتخاب کن",
  commonCountries: "جواب‌های رایج",
  allCountries: "همه‌ی کشورها",
  link: "لینکدین یا سایتت",
  topic: "دوست داری درباره‌ی چی حرف بزنی؟",
  topicHint: "چند خط کافیه. مثلاً چطور کارت رو پیدا کردی یا چی غافلگیرت کرد.",
  optional: "اختیاری",
  submit: "درخواستم رو بفرست",
  submitting: "در حال ارسال…",
  privacy:
    "این‌ها رو فقط تیم تک ایمیگرنتس می‌بینه و فقط برای همین درخواست استفاده می‌شه. عضو خبرنامه هم نمی‌شی. برای حذفش به ما پیام بده:",
  linkedin: "لینکدین",
  errors: {
    name: "اسمت رو بنویس",
    email: "ایمیل رو مثل name@example.com بنویس",
    role: "بنویس چه کاره‌ای",
    country: "کشورت رو از لیست انتخاب کن",
    link: "آدرس رو مثل linkedin.com/in/yourname بنویس",
    topic: "چند کلمه درباره‌ی موضوعت بنویس",
    failed: "نشد و درخواستت فرستاده نشد. لطفاً چند لحظه‌ی دیگه دوباره امتحان کن.",
    unanswered:
      "سایت به‌موقع خبر نداد، پس معلوم نیست درخواستت رسیده یا نه. هنوز همین‌جاست و اشکالی نداره دوباره بفرستی.",
  },
  thanks: {
    title: "درخواستت رسید.",
    body: "ممنون! اگه به برنامه‌ی لایوهامون بخوره، بهت ایمیل می‌زنیم تا وقتش رو هماهنگ کنیم.",
    watch: "لایوهای قبلی رو ببین",
  },
};

export const guestContent: Record<GuestLocale, GuestContent> = { en, fa };

/** The short address we share. functions/_middleware.ts sends it to the Persian page. */
export const guestShortPath = "/guest";
export const guestPath: Record<GuestLocale, string> = { en: "/en/guest", fa: "/fa/guest" };
