// The email Sahar gets about a new request.

import type { GuestRequest } from "./schema.ts";

const countryNames = new Intl.DisplayNames(["fa"], { type: "region" });

export function guestNotice({ name, email, role, topic, country, link, locale }: GuestRequest) {
  const lines = [
    "یکی می‌خواد مهمون لایو بشه.",
    "",
    `اسم: ${name}`,
    `ایمیل: ${email}`,
    `کارش: ${role}`,
    country && `کشور: ${countryNames.of(country) ?? country}`,
    link && `لینک: ${link}`,
    locale === "en" && "فرم انگلیسی رو پر کرده.",
    `\nموضوع:\n${topic}`,
    "",
    "برای جواب دادن، همین ایمیل رو Reply کن.",
  ];
  return {
    subject: `درخواست مهمونی لایو: ${name.replace(/\s+/g, " ")}`,
    text: lines.filter((line) => typeof line === "string").join("\n"),
    replyTo: email,
  };
}
