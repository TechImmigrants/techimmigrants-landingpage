export interface Testimonial {
  /** Names the files in public/members: a video, its captions and its picture. */
  id: string;
  name: string;
  role?: string;
  country: string;
  /** The sentence to show first, and what they went on to say. */
  text: string;
  more: string;
  /** Where in the live they say it. */
  live: { youtubeId: string; seconds: number };
}

// Only what people said in their own live, in their words, without the "um"s.
// Each video is cut from that live. The section is hidden while this list is empty.
export const testimonials: Testimonial[] = [
  {
    id: "farhad",
    name: "فرهاد",
    role: "برنامه‌نویس",
    country: "سوئد",
    text: "من کسی بودم که وبینارهای تک ایمیگرنتس رو داخل ایران می‌دیدم. الان خودم داخل تک ایمیگرنتس وبینار دارم.",
    more: "خیلی برام عزیزه، خیلی برام مهمه. من ۵۰۰ بار اپلای کردم، من ۴۹۸ بار ریجکت شدم. و این ۴۹۸ بار ریجکت شدن نتونست من رو ناامید بکنه از پیشرفت کردن، از یاد گرفتن، از اپلای کردن. شما هم ناامید نشید و قطعاً موفق می‌شید.",
    live: { youtubeId: "RtAWGrXUXNs", seconds: 4150 },
  },
  {
    id: "morteza",
    name: "مرتضی",
    role: "بک‌اند دولوپر",
    country: "بریتانیا",
    text: "ویدیوهای کسایی که توی تک ایمیگرنتس تجربیاتشون رو گذاشته بودن، خیلی خیلی برام مفید بود.",
    more: "من فکر کنم اون موقع ۹۰٪ ویدیوهای تک ایمیگرنتس رو دیدم، توی اون ۲ ماه. ۸، ۹ ساعت در روز کارم این شده بود دیگه.",
    live: { youtubeId: "Qgaot4a2CzA", seconds: 717 },
  },
  {
    id: "reza",
    name: "رضا",
    role: "DevOps",
    country: "هلند",
    text: "واقعاً این خیلی پروژه‌ی خوبیه که این تجربیات مستند بشه و استفاده بشه. من خودم موقع مهاجرت خیلی به دردم خورد وبینارهای تک ایمیگرنتس.",
    more: "واقعاً دیدم رو خیلی باز کرد، به عنوان یه سری مثال. و خوشحالم که خودمم بتونم کمک کمی توی این جنبه بکنم.",
    live: { youtubeId: "oO4_AAgrz5Q", seconds: 5360 },
  },
  {
    id: "mohammad",
    name: "محمد",
    role: "بک‌اند دولوپر",
    country: "سوئد",
    text: "ویدیوهای تک ایمیگرنتس واقعاً خیلی به من کمک کرد.",
    more: "بچه‌هایی که صحبت می‌کردن در مورد همین زبان و مصاحبه و این‌ها، واقعاً هم بهم اعتمادبه‌نفس می‌داد که اون‌قدری هم برام سخت نیست که بخوام برای خودم بزرگش کنم.",
    live: { youtubeId: "OUz9hVQbFdM", seconds: 274 },
  },
];
