import { communityYears, persianSiteUrl } from "../content/communityData.ts";

export const joinHref = "/fa/join";

/** Pictures are served from here because YouTube's are blocked for visitors in Iran. */
export const videoImage = (youtubeId: string) => `/home/${youtubeId}.jpg`;
export const videoUrl = (youtubeId: string) => `https://youtu.be/${youtubeId}`;

export const hero = {
  title: "می‌خوای با کار توی تکنولوژی مهاجرت کنی؟ تنها نرو.",
  lead: "از کسایی که همین راه رو رفتن بشنو، سؤالت رو بپرس و برای رزومه‌ت نظر بگیر.",
  join: "عضو جامعه شو",
  note: "رایگانه و همین که عضو بشی، چک‌لیست رزومه رو می‌گیری.",
  play: "توی یک دقیقه و نیم ببین اینجا چه خبره",
  film: "فیلم معرفی تک ایمیگرنتس",
};

/** The résumé bot's part of the homepage. The menu leads to it. */
export const botUrl = "https://t.me/CV_RoastBot";
export const botSectionId = "resume-bot";
export const botHref = `${persianSiteUrl}#${botSectionId}`;

export const bot = {
  menu: "بات رزومه",
  menuBadge: "آزمایشی",
  badge: "نسخه‌ی آزمایشی",
  title: "رزومه‌ت رو برای CV Roast بفرست و بازخورد بگیر",
  lead: "CV Roast بات تلگرام تک ایمیگرنتسه. رزومه‌ت رو بررسی می‌کنه و بهت می‌گه چطوره، مناسب هست یا نه.",
  open: "بات رو توی تلگرام باز کن",
  note: "توی تلگرام Start رو بزن و رزومه‌ت رو بفرست. بات هنوز آزمایشیه و ممکنه اشتباه کنه.",
  /** An example we wrote, not a real answer of the bot. */
  example: {
    caption: "یک گفت‌وگوی نمونه",
    name: "CV Roast",
    file: "resume.pdf",
    answer: [
      "عنوان شغلیت بالای صفحه‌ست و راحت پیدا می‌شه.",
      "نوشتی «حجم اپ رو کم کردم»، ولی معلوم نیست چقدر. عددش رو هم بنویس.",
      "هنوز آماده‌ی فرستادن نیست. اول این مورد رو درست کن.",
    ],
  },
};

export interface Topic {
  name: string;
  videos: readonly { youtubeId: string; title: string }[];
}

export const topics: readonly Topic[] = [
  {
    name: "رزومه و مصاحبه",
    videos: [
      { youtubeId: "Gt2AQG-u8xM", title: "وبینار رزومه‌نویسی و مصاحبه، قسمت اول" },
      { youtubeId: "5rzo1n7Or5s", title: "کدوم رزومه انتخاب می‌شه؟ بررسی رزومه‌های واقعی با جان ادیب" },
      { youtubeId: "wHblK2_DTDw", title: "ریکروترها رزومه‌ت رو واقعاً چطور بررسی می‌کنن؟ (به انگلیسی)" },
    ],
  },
  {
    name: "راه ویزا",
    videos: [
      { youtubeId: "x7ywV5IEw4I", title: "گرفتن کارت شانس آلمان، بدون زبان آلمانی" },
      { youtubeId: "nSXZzTKNWhw", title: "ویزای کار استرالیا و هلند، و آفر فیس‌بوک" },
      { youtubeId: "UwIsnGegbwE", title: "مهاجرت تحصیلی به هلند: ۱۵ مصاحبه تا جاب‌آفر" },
    ],
  },
  {
    name: "هوش مصنوعی و شغلم",
    videos: [
      { youtubeId: "PtVPckrgzH8", title: "هوش مصنوعی شغلت رو می‌گیره؟" },
      { youtubeId: "gavgQ14ik7I", title: "آینده‌ی DevOps و SRE در عصر هوش مصنوعی" },
      { youtubeId: "1mW81DoAJk0", title: "بازار کار داره عوض می‌شه، چطور آماده بشیم؟" },
    ],
  },
  {
    name: "زندگی بعد از مهاجرت",
    videos: [
      { youtubeId: "dv0JM0jI__w", title: "زندگی و کار ریحانه نصیری توی برلین" },
      { youtubeId: "VMAWq0zuujM", title: "بعد از مهاجرت، با علیرضا از سوئد" },
      { youtubeId: "LV4HOJNUV4k", title: "چرا دوست پیدا کردن توی اروپا سخته؟" },
    ],
  },
];

export const stories = [
  {
    youtubeId: "gEJ6GVnHjwA",
    result: "۴۰۰ اپلای بی‌نتیجه",
    body: "امیر برای آلمان اپلای می‌کرد، ولی رزومه‌ش به سبک آمریکا بود. نوع رزومه رو عوض کرد و اولین اپلایش قبول شد و رفت جلو.",
    link: "داستان امیر رو ببین",
  },
  {
    youtubeId: "eme6xihsihQ",
    result: "۴ پیشنهاد کاری",
    body: "علیرضا بعد از صدها درخواستِ ردشده، چهار پیشنهاد کاری توی هلند گرفت.",
    link: "داستان علیرضا رو ببین",
  },
  {
    youtubeId: "r9rfghFHrdE",
    result: "آفر از داخل ایران",
    body: "هادی بدون ریفرال آفر گرفت و نوامبر ۲۰۲۶ برای کار رفت اسپانیا.",
    link: "داستان هادی رو ببین",
  },
] as const;

const persianNumber = new Intl.NumberFormat("fa-IR");

/** Rounded down, so they stay true as interviews are added. */
export const atLeast = { interviews: 190, countries: 20 };

export const closing = {
  title: "بقیه‌ی راه رو با هم بریم",
  lead: "چک‌لیست رزومه رو همین الان بگیر، و خبرنامه، رویدادها و فرصت‌ها رو با ایمیل.",
  facts: [
    `${persianNumber.format(communityYears())} سال کنار هم`,
    `بیش از ${persianNumber.format(atLeast.interviews)} لایو و وبینار`,
    `تجربه از بیش از ${persianNumber.format(atLeast.countries)} کشور`,
    "کاملاً داوطلبانه",
  ],
};
