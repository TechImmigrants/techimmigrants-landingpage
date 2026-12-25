// Shared by the form, the API function and the tests. Option ids are stored in
// the database, so rename labels freely but never reuse or repurpose an id.

export const COUNTRY_UNDISCLOSED = "XX";

export const countryCodes = [
  "AD","AE","AF","AG","AL","AM","AO","AR","AT","AU","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ",
  "BN","BO","BR","BS","BT","BW","BY","BZ","CA","CD","CF","CG","CH","CI","CL","CM","CN","CO","CR","CU",
  "CV","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","ER","ES","ET","FI","FJ","FM","FR","GA",
  "GB","GD","GE","GH","GM","GN","GQ","GR","GT","GW","GY","HK","HN","HR","HT","HU","ID","IE","IL","IN",
  "IQ","IR","IS","IT","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KZ","LA","LB","LC",
  "LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MG","MH","MK","ML","MM","MN","MR","MT",
  "MU","MV","MW","MX","MY","MZ","NA","NE","NG","NI","NL","NO","NP","NR","NZ","OM","PA","PE","PG","PH",
  "PK","PL","PS","PT","PW","PY","QA","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SI","SK","SL",
  "SM","SN","SO","SR","SS","ST","SV","SY","SZ","TD","TG","TH","TJ","TL","TM","TN","TO","TR","TT","TV",
  "TW","TZ","UA","UG","US","UY","UZ","VA","VC","VE","VN","VU","WS","XK","YE","ZA","ZM","ZW",
] as const;

export const singleChoice = {
  stage: ["planning", "under_2", "2_to_5", "over_5", "not_planning"],
  role: [
    "software", "data_ai", "devops", "product", "design", "qa", "security",
    "management", "founder", "student", "other",
  ],
  experience: ["none", "0_2", "3_5", "6_10", "over_10"],
  workplace: ["home", "hybrid", "office", "not_working"],
} as const;

export const multiChoice = {
  help: ["cv", "interviews", "relocation", "jobs", "meetups", "workshops", "discounts"],
  channels: ["telegram", "youtube", "x", "linkedin", "instagram"],
} as const;

export type SingleField = keyof typeof singleChoice;
export type MultiField = keyof typeof multiChoice;

export const requiredFields = ["country", "stage", "role", "experience"] as const;
export const MAX_HELP = 3;
export const MAX_ROLE_OTHER = 80;

export interface SurveyAnswers {
  country: string;
  stage: string;
  role: string;
  /** What someone wrote after choosing "Something else", in their own words. */
  roleOther: string | null;
  experience: string;
  workplace: string | null;
  help: string[];
  channels: string[];
}

export interface SurveyContact {
  email: string;
  city: string | null;
}

export type ParseResult =
  | { ok: true; answers: SurveyAnswers; contact: SurveyContact | null }
  | { ok: false; field: string };

const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/;
const allowedCountries = new Set<string>([...countryCodes, COUNTRY_UNDISCLOSED]);

export function isEmail(value: string) {
  return value.length <= 254 && EMAIL.test(value);
}

export function parseSubmission(input: unknown): ParseResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, field: "body" };
  }
  const body = input as Record<string, unknown>;

  if (typeof body.country !== "string" || !allowedCountries.has(body.country)) {
    return { ok: false, field: "country" };
  }

  const singles = {} as Record<SingleField, string | null>;
  for (const field of Object.keys(singleChoice) as SingleField[]) {
    const value = body[field] ?? null;
    if (value === null) {
      if ((requiredFields as readonly string[]).includes(field)) return { ok: false, field };
      singles[field] = null;
      continue;
    }
    if (typeof value !== "string" || !(singleChoice[field] as readonly string[]).includes(value)) {
      return { ok: false, field };
    }
    singles[field] = value;
  }

  const multis = {} as Record<MultiField, string[]>;
  for (const field of Object.keys(multiChoice) as MultiField[]) {
    const value = body[field] ?? [];
    const allowed = multiChoice[field] as readonly string[];
    if (!Array.isArray(value) || value.some((item) => !allowed.includes(item))) {
      return { ok: false, field };
    }
    multis[field] = allowed.filter((item) => value.includes(item));
  }
  if (multis.help.length > MAX_HELP) return { ok: false, field: "help" };

  // Kept only with "Something else": the box is hidden for every other role.
  const written = body.roleOther ?? "";
  if (typeof written !== "string") return { ok: false, field: "roleOther" };
  const roleOther =
    singles.role === "other" ? written.replace(/\s+/g, " ").trim().slice(0, MAX_ROLE_OTHER) : "";

  let contact: SurveyContact | null = null;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email) {
    if (!isEmail(email)) return { ok: false, field: "email" };
    if (body.consent !== true) return { ok: false, field: "consent" };
    const city = typeof body.city === "string" ? body.city.trim().slice(0, 80) : "";
    contact = { email, city: city || null };
  }

  return {
    ok: true,
    answers: {
      country: body.country,
      stage: singles.stage!,
      role: singles.role!,
      roleOther: roleOther || null,
      experience: singles.experience!,
      workplace: singles.workplace,
      ...multis,
    },
    contact,
  };
}
