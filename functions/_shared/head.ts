// Writes the head of a page. Telegram, LinkedIn and search engines read it without running the app.

import { notFoundTitle, pageAddress, pages, type PageLocale } from "../../src/routing/pages.ts";

const SITE = "https://techimmigrants.com";

/** What index.html and fa/index.html have between their page comments. */
const PAGE_HEAD = /<!-- page -->[\s\S]*?<!-- \/page -->/;

const images: Record<PageLocale, { url: string; alt: string }> = {
  en: {
    url: `${SITE}/og-image-en.jpg`,
    alt: "Tech Immigrants: six years of Persian speakers in tech helping each other move forward",
  },
  fa: {
    url: `${SITE}/og-image-fa.jpg`,
    alt: "می‌خوای با کار توی تکنولوژی مهاجرت کنی؟ تنها نرو. تک ایمیگرنتس",
  },
};

const inHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const meta = (name: string, content: string) =>
  `<meta ${name.startsWith("og:") ? "property" : "name"}="${name}" content="${inHtml(content)}" />`;

function alternates(key: string) {
  const { locale, translation } = pages[key];
  if (!translation) return [];
  const [en, fa] = locale === "en" ? [key, translation] : [translation, key];
  return Object.entries({ en, fa, "x-default": fa }).map(
    ([language, page]) =>
      `<link rel="alternate" hreflang="${language}" href="${SITE}${pageAddress(page)}" />`,
  );
}

export function pageHead(key: string) {
  const page = pages[key];
  const address = SITE + pageAddress(key);
  const image = images[page.locale];

  return [
    `<title>${inHtml(page.title)}</title>`,
    meta("description", page.description),
    ...(page.unlisted ? [meta("robots", "noindex")] : []),
    `<link rel="canonical" href="${address}" />`,
    ...alternates(key),
    meta("og:type", key.startsWith("/fa/blog/") ? "article" : "website"),
    meta("og:site_name", "Tech Immigrants"),
    meta("og:locale", page.locale === "fa" ? "fa_IR" : "en_US"),
    meta("og:url", address),
    meta("og:title", page.shareTitle ?? page.title.replace(/ \| [^|]*$/, "")),
    meta("og:description", page.shareDescription ?? page.description),
    meta("og:image", image.url),
    meta("og:image:type", "image/jpeg"),
    meta("og:image:width", "1200"),
    meta("og:image:height", "630"),
    meta("og:image:alt", image.alt),
    meta("twitter:card", "summary_large_image"),
    meta("twitter:site", "@tech_immigrants"),
  ].join("\n    ");
}

/** Puts the head of a page, or of the "not found" page, into one of the HTML entries. */
export const fillHead = (html: string, locale: PageLocale, key?: string) =>
  html.replace(PAGE_HEAD, () =>
    key
      ? pageHead(key)
      : [`<title>${inHtml(notFoundTitle[locale])}</title>`, meta("robots", "noindex")].join("\n    "),
  );

export const sitemap = () =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Object.keys(pages)
      .filter((key) => !pages[key].unlisted)
      .map((key) => `  <url><loc>${SITE}${pageAddress(key)}</loc></url>`),
    "</urlset>\n",
  ].join("\n");
