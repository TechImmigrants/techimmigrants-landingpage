// Every address of the site, with what browsers, search engines and shared links show for it.
// The app takes titles from here. functions/_middleware.ts uses it for the page head, the
// sitemap, redirects and the 404 status. Tests compare it with the routes and the blog.

export type PageLocale = "en" | "fa";

export interface Page {
  locale: PageLocale;
  /** For the browser tab and search results. */
  title: string;
  description: string;
  /** For links shared on Telegram, LinkedIn and so on. The title without the site name if left out. */
  shareTitle?: string;
  shareDescription?: string;
  /** The same page in the other language. */
  translation?: string;
  /** Can be opened, but stays out of search results and the sitemap. */
  unlisted?: boolean;
}

/** Without a slash at the end. */
export const pages: Record<string, Page> = {
  "/fa": {
    locale: "fa",
    title: "تک ایمیگرنتس | مهاجرت با کار توی تکنولوژی",
    description:
      "از کسایی که با کار توی تکنولوژی مهاجرت کردن بشنو، سؤالت رو بپرس و برای رزومه‌ت نظر بگیر. جامعه‌ای داوطلبانه با حدود ۶۵ هزار دنبال‌کننده.",
    shareTitle: "می‌خوای با کار توی تکنولوژی مهاجرت کنی؟ تنها نرو.",
    shareDescription:
      "جامعه‌ای داوطلبانه با حدود ۶۵ هزار دنبال‌کننده، برای رزومه، مصاحبه، ویزا و زندگی بعد از مهاجرت.",
    translation: "/en",
  },
  "/fa/lives": {
    locale: "fa",
    title: "همه‌ی لایوها و مهمون‌ها | تک ایمیگرنتس",
    description:
      "توی لایوها از کار، مصاحبه و زندگی‌شون گفتن. ببین توی کشوری که می‌خوای بری، کی هست.",
    shareTitle: "۱۸۸ مهمون از ۲۱ کشور",
  },
  "/fa/resources": {
    locale: "fa",
    title: "منابع | تک ایمیگرنتس",
    description: "چک‌لیست، مقاله و ابزارهای رایگان برای رزومه، مصاحبه و مهاجرت.",
    shareTitle: "چیزهایی که به کارت میان",
  },
  "/fa/blog/9-interview-answers-recruiters-expect": {
    locale: "fa",
    title: "۹ جوابی که ریکروترهای گوگل انتظار دارن بشنون | تک ایمیگرنتس",
    description:
      "فرح شرقی، ریکروتر سابق گوگل، بعد از بررسی بیش از ۱۳۶ هزار رزومه توضیح می‌ده که چرا کاندیداهای باکیفیت صرفاً به خاطر «خیلی صادق بودن» آفر رو از دست می‌دن.",
  },
  "/fa/community": {
    locale: "fa",
    title: "جامعه | تک ایمیگرنتس",
    description:
      "کنار هزاران ایرانی دیگه‌ای باش که توی مسیر مهاجرت و کار توی تکنولوژی هستن. سؤال بپرس و تجربه‌ت رو به اشتراک بذار.",
    shareTitle: "جامعه‌ی تک ایمیگرنتس",
  },
  "/fa/guest": {
    locale: "fa",
    title: "مهمون لایو شو | تک ایمیگرنتس",
    description:
      "اگه با کار توی تکنولوژی مهاجرت کردی یا توی مسیرشی، تجربه‌ی تو هم به درد یکی می‌خوره.",
    shareTitle: "مهمون لایو بعدی ما باش",
    translation: "/en/guest",
  },
  "/fa/join": {
    locale: "fa",
    title: "عضو شو | تک ایمیگرنتس",
    description:
      "خبرنامه، رویدادها و فرصت‌ها رو با ایمیل بگیر. همین که عضو بشی، چک‌لیست رزومه رو هم می‌گیری.",
    shareTitle: "عضو تک ایمیگرنتس شو",
    translation: "/en/join",
  },
  "/fa/survey": {
    locale: "fa",
    title: "نظرسنجی اعضا | تک ایمیگرنتس",
    description: "هفت سؤال کوتاه درباره‌ی کارت و مسیر مهاجرتت. بگو چی به دردت می‌خوره.",
    translation: "/survey",
  },
  "/fa/partners": {
    locale: "fa",
    title: "همکاری و اسپانسری | تک ایمیگرنتس",
    description:
      "آدم‌ها برای تجربه‌ی واقعی از رزومه، مصاحبه، ویزا و زندگی بعد از مهاجرت میان اینجا.",
    shareTitle: "شرکتتون رو به فارسی‌زبان‌های تکنولوژی معرفی کنید",
    translation: "/en/partners",
  },
  // What new members get for signing up.
  "/fa/resume-checklist": {
    locale: "fa",
    title: "چک‌لیست رزومه | تک ایمیگرنتس",
    description:
      "این چک‌لیست کمک می‌کنه توی همون چند ثانیه‌ی اول معلوم بشه چه کاره‌ای و چرا به اون شغل می‌خوری.",
    shareTitle: "رزومه‌ت رو قبل از فرستادن با این چک‌لیست مرور کن",
    unlisted: true,
  },
  // List it again when a workshop is open.
  "/fa/workshops": {
    locale: "fa",
    title: "کارگاه‌ها | تک ایمیگرنتس",
    description: "عضو شو تا رویدادها رو با ایمیل بگیری.",
    unlisted: true,
  },
  "/en": {
    locale: "en",
    title: "Tech Immigrants | Persian speakers in tech, helping each other abroad",
    description:
      "A volunteer-run community for Persian speakers in tech, with 65K followers. Real experience on CVs, interviews, visas, relocation, and life after the move.",
    shareTitle: "Six years of Persian speakers in tech, helping each other move forward",
    translation: "/fa",
  },
  "/en/guest": {
    locale: "en",
    title: "Be a guest | Tech Immigrants",
    description:
      "If you've moved for a tech job, or you're on your way, your story can help someone too.",
    shareTitle: "Be our next live guest",
    translation: "/fa/guest",
  },
  "/en/join": {
    locale: "en",
    title: "Join us | Tech Immigrants",
    description: "Get our newsletter, events and opportunities by email.",
    shareTitle: "Join Tech Immigrants",
    translation: "/fa/join",
  },
  "/en/partners": {
    locale: "en",
    title: "Partner with us | Tech Immigrants",
    description:
      "People come to us for first-hand experience with CVs, interviews, visas and life after the move.",
    shareTitle: "Reach Persian speakers building tech careers abroad",
    translation: "/fa/partners",
  },
  "/survey": {
    locale: "en",
    title: "Member survey | Tech Immigrants",
    description: "Seven short questions about your work and your move. Tell us what would help you.",
    translation: "/fa/survey",
  },
};

export const notFoundTitle: Record<PageLocale, string> = {
  en: "Page not found | Tech Immigrants",
  fa: "صفحه پیدا نشد | تک ایمیگرنتس",
};

export const pageKey = (path: string) => path.toLowerCase().replace(/\/+$/, "") || "/";

/** The address of a page as we write and share it. */
export const pageAddress = (key: string) => (key === "/fa" || key === "/en" ? `${key}/` : key);
