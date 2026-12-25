// The email Sahar gets about a new request.

import { partnersContent } from "./content.ts";
import type { PartnerRequest } from "./schema.ts";

export function partnerNotice({ kinds, company, name, email, link, message, locale }: PartnerRequest) {
  const { ideas, form } = partnersContent.fa;
  const wishes = kinds.map((kind) => (kind === "other" ? form.other : ideas.items[kind].title));
  const lines = [
    "یه درخواست همکاری از سایت رسیده.",
    "",
    `شرکت یا کامیونیتی: ${company}`,
    `اسم: ${name}`,
    `ایمیل: ${email}`,
    link && `سایت: ${link}`,
    `انتخابشون: ${wishes.join("، ")}`,
    locale === "en" && "فرم انگلیسی رو پر کردن.",
    message && `\nتوضیح:\n${message}`,
    "",
    "برای جواب دادن، همین ایمیل رو Reply کن.",
  ];
  return {
    subject: `درخواست همکاری: ${company.replace(/\s+/g, " ")}`,
    text: lines.filter((line) => typeof line === "string").join("\n"),
    replyTo: email,
  };
}
