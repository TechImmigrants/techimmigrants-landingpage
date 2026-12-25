export type SurveyLocale = "en" | "fa";

interface ChoiceQuestion {
  label: string;
  hint?: string;
  options: Record<string, string>;
}

const en = {
  pageTitle: "Member survey | Tech Immigrants",
  eyebrow: "Member survey · 2 minutes",
  title: "Tell us what would help you",
  lead: "Seven short questions about your work and your move. No name needed.",
  benefitsTitle: "What you get",
  benefits: [
    {
      title: "See where everyone is",
      body: "The countries members live in and the work they do, shown on this page once 50 people have answered.",
    },
    {
      title: "Invitations that fit",
      body: "Leave your email and we'll write when a workshop or meetup matches your country, role or topics.",
    },
    {
      title: "More for members",
      body: "We show companies the overall results when we ask for job openings and discounts for members.",
    },
  ],
  sections: { you: "You and your move", work: "How you work", community: "You and the community" },
  required: "Required",
  optional: "Optional",
  questions: {
    country: {
      label: "Which country do you live in?",
      placeholder: "Choose a country",
      common: "Common answers",
      all: "All countries",
      undisclosed: "I'd rather not say",
    },
    stage: {
      label: "Where are you with moving abroad?",
      options: {
        planning: "Planning to move",
        under_2: "Moved less than 2 years ago",
        "2_to_5": "Moved 2–5 years ago",
        over_5: "Moved over 5 years ago",
        not_planning: "Not planning to move",
      },
    } as ChoiceQuestion,
    role: {
      label: "What's closest to your role?",
      options: {
        software: "Software engineering",
        data_ai: "Data and AI",
        devops: "DevOps and infrastructure",
        product: "Product management",
        design: "Design and research",
        qa: "Testing and QA",
        security: "Security",
        management: "Engineering management",
        founder: "Founder",
        student: "Student",
        other: "Something else",
      },
    } as ChoiceQuestion,
    experience: {
      label: "How long have you worked in tech?",
      options: {
        none: "Not yet",
        "0_2": "Up to 2 years",
        "3_5": "3–5 years",
        "6_10": "6–10 years",
        over_10: "Over 10 years",
      },
    } as ChoiceQuestion,
    workplace: {
      label: "Where do you mostly work?",
      options: {
        home: "At home",
        hybrid: "Home and office",
        office: "At an office",
        not_working: "Not working right now",
      },
    } as ChoiceQuestion,
    help: {
      label: "What would help you most right now?",
      hint: "Choose up to 3",
      options: {
        cv: "CV feedback",
        interviews: "Interview practice",
        relocation: "Visa and relocation experience",
        jobs: "Job openings",
        meetups: "Meeting people near me",
        workshops: "Hands-on workshops",
        discounts: "Discounts on tools and equipment",
      },
    } as ChoiceQuestion,
    channels: {
      label: "Where do you follow Tech Immigrants?",
      hint: "Choose all that apply",
      options: {
        telegram: "Telegram",
        youtube: "YouTube",
        x: "X",
        linkedin: "LinkedIn",
        instagram: "Instagram",
      },
    } as ChoiceQuestion,
  },
  contact: {
    title: "Want invitations?",
    body: "Your email is stored apart from your answers, with only your country, role and the topics you chose.",
    email: "Email",
    city: "City, for local meetups",
    consent: "Email me about Tech Immigrants events, workshops and member offers. I can stop at any time.",
  },
  privacy:
    "We show companies the results as totals, for groups of 10 or more. To have your email deleted, message us on LinkedIn.",
  submit: "Send my answers",
  submitting: "Sending…",
  errors: {
    summary: "A few answers still need attention.",
    choose: "Choose one answer",
    country: "Choose a country, or “I'd rather not say”",
    email: "Enter an email like name@example.com",
    consent: "Tick the box so we can email you, or clear the email field",
    failed: "Your answers weren't saved. They're still here, so please try again in a moment.",
  },
  thanks: {
    title: "Thank you, your answers are in.",
    body: "The more of us answer, the clearer the picture. Could you pass it on to a friend in tech?",
    share: "Share on Telegram",
    copy: "Copy the link",
    copied: "Link copied",
    shareText: "Tell Tech Immigrants what would help you. It takes 2 minutes:",
    pending: "Results appear here once 50 members have answered.",
    countries: "Where members live",
    roles: "What members do",
  },
};

export type SurveyContent = typeof en;

const fa: SurveyContent = {
  pageTitle: "نظرسنجی اعضا | تک ایمیگرنتس",
  eyebrow: "نظرسنجی اعضا · ۲ دقیقه",
  title: "بگو چی به دردت می‌خوره",
  lead: "هفت سؤال کوتاه درباره‌ی کارت و مسیر مهاجرتت. اسم هم نمی‌خواد.",
  benefitsTitle: "چی به تو می‌رسه؟",
  benefits: [
    {
      title: "می‌بینی بقیه کجان",
      body: "وقتی ۵۰ نفر جواب بدن، توی همین صفحه می‌بینی اعضا کجا زندگی می‌کنن و چه کاری انجام می‌دن.",
    },
    {
      title: "دعوت‌های مرتبط",
      body: "اگه ایمیلت رو بذاری، برای ورکشاپ‌ها و دورهمی‌هایی که به کشور، نقش یا موضوع‌هات می‌خوره خبرت می‌کنیم.",
    },
    {
      title: "فرصت‌های بیشتر برای اعضا",
      body: "نتیجه‌ی کلی رو به شرکت‌ها نشون می‌دیم تا برای اعضا فرصت شغلی و تخفیف بگیریم.",
    },
  ],
  sections: { you: "خودت و مسیر مهاجرتت", work: "کار کردنت", community: "تو و جامعه" },
  required: "ضروری",
  optional: "اختیاری",
  questions: {
    country: {
      label: "توی کدوم کشور زندگی می‌کنی؟",
      placeholder: "یک کشور انتخاب کن",
      common: "جواب‌های رایج",
      all: "همه‌ی کشورها",
      undisclosed: "ترجیح می‌دم نگم",
    },
    stage: {
      label: "کجای مسیر مهاجرتی؟",
      options: {
        planning: "می‌خوام مهاجرت کنم",
        under_2: "کمتر از ۲ ساله مهاجرت کردم",
        "2_to_5": "۲ تا ۵ ساله مهاجرت کردم",
        over_5: "بیشتر از ۵ ساله مهاجرت کردم",
        not_planning: "قصد مهاجرت ندارم",
      },
    },
    role: {
      label: "نقشت به کدوم نزدیک‌تره؟",
      options: {
        software: "مهندسی نرم‌افزار",
        data_ai: "داده و هوش مصنوعی",
        devops: "DevOps و زیرساخت",
        product: "مدیریت محصول",
        design: "طراحی و تحقیق کاربر",
        qa: "تست و کیفیت",
        security: "امنیت",
        management: "مدیریت تیم فنی",
        founder: "بنیان‌گذار",
        student: "دانشجو",
        other: "یه چیز دیگه",
      },
    },
    experience: {
      label: "چند ساله توی صنعت تک کار می‌کنی؟",
      options: {
        none: "هنوز شروع نکردم",
        "0_2": "تا ۲ سال",
        "3_5": "۳ تا ۵ سال",
        "6_10": "۶ تا ۱۰ سال",
        over_10: "بیشتر از ۱۰ سال",
      },
    },
    workplace: {
      label: "بیشتر کجا کار می‌کنی؟",
      options: {
        home: "خونه",
        hybrid: "هم خونه، هم دفتر",
        office: "دفتر",
        not_working: "فعلاً کار نمی‌کنم",
      },
    },
    help: {
      label: "الان چی بیشتر از همه کمکت می‌کنه؟",
      hint: "حداکثر ۳ تا انتخاب کن",
      options: {
        cv: "بازخورد روی رزومه",
        interviews: "تمرین مصاحبه",
        relocation: "تجربه‌ی ویزا و جابه‌جایی",
        jobs: "فرصت‌های شغلی",
        meetups: "آشنایی با آدم‌های نزدیکم",
        workshops: "ورکشاپ عملی",
        discounts: "تخفیف ابزار و تجهیزات",
      },
    },
    channels: {
      label: "تک ایمیگرنتس رو کجا دنبال می‌کنی؟",
      hint: "هر چندتا که لازمه انتخاب کن",
      options: {
        telegram: "تلگرام",
        youtube: "یوتیوب",
        x: "ایکس",
        linkedin: "لینکدین",
        instagram: "اینستاگرام",
      },
    },
  },
  contact: {
    title: "دعوت‌نامه می‌خوای؟",
    body: "ایمیلت جدا از جواب‌هات ذخیره می‌شه و فقط کشور، نقش و موضوع‌هایی که انتخاب کردی کنارشه.",
    email: "ایمیل",
    city: "شهر، برای دورهمی‌های محلی",
    consent: "درباره‌ی رویدادها، ورکشاپ‌ها و پیشنهادهای ویژه‌ی اعضا به من ایمیل بزنید. هر وقت بخوام می‌تونم لغوش کنم.",
  },
  privacy:
    "نتیجه‌ها رو به شکل آمار کلی و برای گروه‌های ۱۰ نفره و بزرگ‌تر به شرکت‌ها نشون می‌دیم. برای حذف ایمیلت توی لینکدین به ما پیام بده.",
  submit: "فرستادن جواب‌ها",
  submitting: "در حال ارسال…",
  errors: {
    summary: "چندتا از جواب‌ها هنوز کامل نیست.",
    choose: "یکی از گزینه‌ها رو انتخاب کن",
    country: "یک کشور یا «ترجیح می‌دم نگم» رو انتخاب کن",
    email: "ایمیل رو مثل name@example.com بنویس",
    consent: "برای دریافت ایمیل این گزینه رو بزن، یا ایمیل رو پاک کن",
    failed: "جواب‌هات ذخیره نشد. هنوز همین‌جان، لطفاً چند لحظه‌ی دیگه دوباره بفرست.",
  },
  thanks: {
    title: "ممنون، جواب‌هات رسید.",
    body: "هرچی بیشتر جواب بدیم، تصویر روشن‌تر می‌شه. برای یه دوست توی صنعت تک هم می‌فرستی؟",
    share: "فرستادن در تلگرام",
    copy: "کپی لینک",
    copied: "لینک کپی شد",
    shareText: "به تک ایمیگرنتس بگو چی به دردت می‌خوره. ۲ دقیقه طول می‌کشه:",
    pending: "وقتی ۵۰ نفر جواب بدن، نتیجه‌ها همین‌جا میاد.",
    countries: "اعضا کجا زندگی می‌کنن",
    roles: "اعضا چه کاری انجام می‌دن",
  },
};

export const surveyContent: Record<SurveyLocale, SurveyContent> = { en, fa };
export const surveyPath: Record<SurveyLocale, string> = { en: "/survey", fa: "/fa/survey" };
