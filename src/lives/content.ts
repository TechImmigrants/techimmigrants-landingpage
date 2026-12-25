import { guestPath } from "../guest/content.ts";
import { inPersian } from "./format.ts";

export const livesPath = "/fa/lives";
export const livesShortPath = "/lives";

/** Everyone in guests.json except the host. A test keeps these true. */
export const guestTotals = { guests: 188, countries: 21 };

const guestCount = inPersian(guestTotals.guests);
const countryCount = inPersian(guestTotals.countries);

export const livesPage = {
  documentTitle: "همه‌ی لایوها و مهمون‌ها | تک ایمیگرنتس",
  label: "لایوها",
  title: `${guestCount} مهمون از ${countryCount} کشور`,
  lead: "روی یه کشور بزن تا ببینی کی اونجا زندگی می‌کنه، بعد لایوش رو توی یوتیوب ببین.",
  note: "هر مهمون یک بار شمرده شده و کشورها مال زمان لایو هستن. سحر میزبان لایوهاست و جزو مهمون‌ها حساب نشده.",
  invitation: { text: "تو هم تجربه‌ای داری؟", link: "مهمون لایو بعدی ما باش", href: guestPath.fa },
};

/** The countries with the most guests, for the homepage. A test keeps the counts and faces true. */
export const livesTeaser = {
  title: `${guestCount} مهمون از ${countryCount} کشور`,
  lead: "توی لایوها از کار، مصاحبه و زندگی‌شون گفتن. ببین توی کشوری که می‌خوای بری، کی هست.",
  link: "همه‌ی لایوها",
  countries: [
    { code: "NL", name: "هلند", guests: 44, faces: ["006", "026", "027", "030"] },
    { code: "DE", name: "آلمان", guests: 38, faces: ["004", "012", "018", "020"] },
    { code: "SE", name: "سوئد", guests: 25, faces: ["016", "040", "041", "045"] },
    { code: "GB", name: "بریتانیا", guests: 17, faces: ["001", "002", "003", "005"] },
    { code: "US", name: "آمریکا", guests: 10, faces: ["008", "038", "043", "065"] },
    { code: "CA", name: "کانادا", guests: 8, faces: ["035", "094", "108", "110"] },
  ],
} as const;
