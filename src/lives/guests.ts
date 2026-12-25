import interviews from "../data/interviews.json" with { type: "json" };
import { inPersian } from "./format.ts";
import guestList from "./guests.json" with { type: "json" };

export const fields = {
  software_general: "مهندس نرم‌افزار",
  frontend: "فرانت‌اند",
  backend: "بک‌اند",
  fullstack: "فول‌استک",
  mobile: "موبایل",
  devops_cloud_sre: "دواپس و کلاد",
  data_ml: "داده و هوش مصنوعی",
  security: "امنیت",
  qa: "تست نرم‌افزار",
  embedded_network: "شبکه و امبدد",
  game: "بازی‌سازی",
  design: "طراحی",
  product: "مدیریت محصول",
  engineering_lead: "مدیر فنی",
  founder: "بنیان‌گذار",
  recruiting_hr: "استخدام",
  marketing: "مارکتینگ",
  research_phd: "پژوهش و دکترا",
  other: "کارهای دیگه",
} as const;

export const countries = {
  NL: "هلند",
  DE: "آلمان",
  SE: "سوئد",
  GB: "بریتانیا",
  US: "آمریکا",
  CA: "کانادا",
  FI: "فنلاند",
  AT: "اتریش",
  ES: "اسپانیا",
  DK: "دانمارک",
  PT: "پرتغال",
  IT: "ایتالیا",
  FR: "فرانسه",
  TH: "تایلند",
  AU: "استرالیا",
  BE: "بلژیک",
  EE: "استونی",
  HK: "هنگ‌کنگ",
  IE: "ایرلند",
  JP: "ژاپن",
  MY: "مالزی",
} as const;

/** Guests who still lived there. It is not one of the countries people moved to. */
const homeCountry = { IR: "ایران" } as const;

export type Country = keyof typeof countries;
export type Field = keyof typeof fields;

export interface Live {
  /** Null when the video is private. */
  youtubeId: string | null;
  year: number;
}

export interface Guest {
  id: string;
  /** Null for people from a private webinar. They are counted, but not named. */
  name: string | null;
  country: Country | keyof typeof homeCountry | null;
  field: Field | null;
  role: string | null;
  company: string | null;
  /** Whether public/lives has a photo named after the id. */
  photo: boolean;
  /** Shown with the guests, but not counted as one. */
  host?: boolean;
  /** Newest first. */
  lives: readonly Live[];
}

export interface Filters {
  text: string;
  country: string;
  year: string;
  field: string;
}

export const guests = guestList as readonly Guest[];

export const years = [...new Set(guests.flatMap(({ lives }) => lives.map(({ year }) => year)))].sort(
  (a, b) => b - a,
);

export const guestName = (guest: Guest) => guest.name ?? "مهمون وبینار خصوصی";
export const guestRole = (guest: Guest) => guest.role ?? (guest.field ? fields[guest.field] : null);
export const countryName = ({ country }: Guest) =>
  country ? { ...countries, ...homeCountry }[country] : null;
export const countGuests = (people: readonly Guest[]) => people.filter(({ host }) => !host).length;

/** The guest's lives in the chosen year, or all of them. */
export const livesIn = (guest: Guest, year: string) =>
  guest.lives.filter((live) => !year || live.year === Number(year));

const titles = new Map(interviews.map(({ youtubeId, title }) => [youtubeId, title]));

/** The video's title on YouTube. A few lives aren't in interviews.json and have none. */
export const liveTitle = ({ youtubeId }: Live) => (youtubeId ? titles.get(youtubeId) : undefined);

/** Makes Arabic letters, half spaces and other digits match what people type. */
const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[آأإ]/g, "ا")
    .replace(/\u200c/g, " ")
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/\d/g, (digit) => inPersian(Number(digit)))
    .trim();

const wordsOf = (text: string) => normalize(text).split(/\s+/).filter(Boolean);

const searchText = new Map(
  guests.map((guest) => [
    guest.id,
    normalize(
      [
        guest.name,
        guest.role,
        guest.company,
        guest.field && fields[guest.field],
        countryName(guest),
        ...guest.lives.flatMap((live) => [live.year, liveTitle(live)]),
      ]
        .filter(Boolean)
        .join(" "),
    ),
  ]),
);

export function filterGuests({ text, country, year, field }: Filters) {
  const wanted = wordsOf(text);
  return guests.filter(
    (guest) =>
      wanted.every((word) => searchText.get(guest.id)?.includes(word)) &&
      (!country || guest.country === country) &&
      (!field || guest.field === field) &&
      livesIn(guest, year).length > 0,
  );
}

/** The title, when it is what the search found. It tells people why the guest is listed. */
export function matchingTitle(live: Live, text: string) {
  const title = liveTitle(live);
  if (!title) return undefined;
  const searched = normalize(title);
  return wordsOf(text).some((word) => searched.includes(word)) ? title : undefined;
}
