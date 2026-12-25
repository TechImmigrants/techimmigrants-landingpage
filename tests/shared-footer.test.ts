import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { communityFooterContent } from "../src/components/community-footer/communityFooterContent.ts";
import {
  socialProfiles,
  telegramChannelProfile,
} from "../src/content/communityData.ts";
import { guestPath } from "../src/guest/content.ts";
import { joinPath } from "../src/join/content.ts";
import { surveyPath } from "../src/member-survey/content.ts";

const projectFile = (path: string) => new URL(`../${path}`, import.meta.url);

test("English and Persian pages render the same localized footer", () => {
  const englishPage = readFileSync(projectFile("src/english/EnglishHomePage.tsx"), "utf8");
  const persianFooter = readFileSync(projectFile("src/components/landing/Footer.tsx"), "utf8");

  assert.match(englishPage, /<CommunityFooter locale="en" \/>/);
  assert.match(persianFooter, /<CommunityFooter locale="fa" \/>/);
});

test("the Persian footer keeps the English footer destinations and uses Persian copy", () => {
  const english = communityFooterContent.en;
  const persian = communityFooterContent.fa;
  const profileDestinations = new Set([
    ...Object.values(socialProfiles).map((profile) => profile.url),
    telegramChannelProfile.url,
  ]);

  assert.equal(persian.locale, "fa");
  assert.equal(persian.direction, "rtl");
  assert.match(persian.description, /[\u0600-\u06ff]/);
  assert.deepEqual(
    new Set(persian.channels.map((channel) => channel.href)),
    profileDestinations,
  );
  assert.deepEqual(
    persian.channels.map((channel) => channel.href),
    english.channels.map((channel) => channel.href),
  );
  assert.equal(persian.homeHref, "#top");
  assert.equal(english.homeHref, "#top");
  assert.equal("workshopsLink" in persian, false);
  assert.deepEqual(persian.language, {
    label: "English",
    hint: "وب‌سایت انگلیسی",
    href: "/en/",
    locale: "en",
    direction: "ltr",
  });
  assert.equal(socialProfiles.instagram.url, "https://www.instagram.com/techimmigrant");
  assert.equal(socialProfiles.instagram.handle, "@techimmigrant");
});

test("the footer links to the pages of the site in its own language", () => {
  const hrefs = (locale: "en" | "fa") => communityFooterContent[locale].site.map(({ href }) => href);

  for (const paths of [surveyPath, guestPath, joinPath]) {
    assert.ok(hrefs("en").includes(paths.en), paths.en);
    assert.ok(hrefs("fa").includes(paths.fa), paths.fa);
  }
  const routes = readFileSync(projectFile("src/PersianRoutes.tsx"), "utf8");
  for (const href of hrefs("fa")) assert.ok(routes.includes(`path="${href.replace("/fa", "")}"`), href);
});

test("the Persian footer localizes platform names", () => {
  const labels = Object.fromEntries(
    communityFooterContent.fa.channels.map((channel) => [channel.id, channel.label]),
  );

  assert.equal(labels.youtube, "یوتیوب");
  assert.equal(labels.x, "ایکس");
  assert.equal(labels.linkedin, "لینکدین");
  assert.equal(labels.instagram, "اینستاگرام");
  assert.equal(labels.github, "گیت‌هاب");
});

test("the footer overrides the page selection color via the inverse surface tokens", () => {
  const component = readFileSync(
    projectFile("src/components/community-footer/CommunityFooter.tsx"),
    "utf8",
  );
  const surfaces = readFileSync(
    projectFile("src/english/styles/tokens/surfaces.css"),
    "utf8",
  );

  assert.doesNotMatch(component, /selection:!bg-\[#/);
  assert.doesNotMatch(component, /selection:!text-\[#/);
  assert.match(surfaces, /\.community-footer--en,\s*\.community-footer--fa\s*\{[^}]*--selection-background:\s*var\(--amber-200\)[^}]*--selection-text:\s*var\(--navy-900\)/s);
});

test("the footer separates the Telegram conversation group from the broadcast channel", () => {
  const englishTelegram = communityFooterContent.en.channels.filter(
    (channel) => channel.platform === "telegram",
  );
  const persianTelegram = communityFooterContent.fa.channels.filter(
    (channel) => channel.platform === "telegram",
  );

  assert.deepEqual(
    englishTelegram.map(({ id, label, href }) => ({ id, label, href })),
    [
      {
        id: "telegram-group",
        label: "Telegram group",
        href: "https://t.me/techimmigrants",
      },
      {
        id: "telegram-channel",
        label: "Telegram channel",
        href: "https://t.me/Tech_Immigrants",
      },
    ],
  );
  assert.deepEqual(
    persianTelegram.map((channel) => channel.href),
    englishTelegram.map((channel) => channel.href),
  );
});

test("the footer description is plain selectable text without a copy interaction", () => {
  const component = readFileSync(
    projectFile("src/components/community-footer/CommunityFooter.tsx"),
    "utf8",
  );
  const content = readFileSync(
    projectFile("src/components/community-footer/communityFooterContent.ts"),
    "utf8",
  );

  assert.match(component, /select-none/);
  assert.match(component, /select-text/);
  assert.match(component, /<p[^>]*community-footer__description-text[^>]*>[\s\S]*\{content\.description\}/);
  assert.doesNotMatch(component, /<button[\s\S]*community-footer__description-copy/);
  assert.doesNotMatch(component, /community-footer__description-copy/);
  assert.doesNotMatch(component, /navigator\.clipboard\.writeText/);
  assert.doesNotMatch(component, /copyDescriptionLabel/);
  assert.doesNotMatch(component, /copyState|copyStatus|aria-live="polite"|<Check|<Copy/);
  assert.match(component, /"community-footer ti-theme"/);
  assert.match(component, /locale === "fa" && "ti-theme--fa"/);
  assert.match(component, /`community-footer--\$\{locale\}`/);
  assert.doesNotMatch(content, /copyDescriptionLabel/);
});

test("the shared footer uses Tailwind instead of a standalone component stylesheet", () => {
  assert.equal(
    existsSync(projectFile("src/components/community-footer/community-footer.css")),
    false,
  );

  const component = readFileSync(
    projectFile("src/components/community-footer/CommunityFooter.tsx"),
    "utf8",
  );
  assert.doesNotMatch(component, /community-footer\.css/);
});

test("the Persian footer uses Persian typography and keeps handles near their labels", () => {
  const component = readFileSync(
    projectFile("src/components/community-footer/CommunityFooter.tsx"),
    "utf8",
  );

  assert.match(
    component,
    /locale === "en"\s*\? "\[font-family:var\(--font-mono\)\]"\s*: "font-sans"/s,
  );
  assert.match(component, /locale === "fa" \? "text-right" : "text-left"/);
});

test("the Persian header and footer share one community tagline source", () => {
  const communityData = readFileSync(
    projectFile("src/content/communityData.ts"),
    "utf8",
  );
  const headerContent = readFileSync(
    projectFile("src/components/landing/persianInstitutionalContent.ts"),
    "utf8",
  );
  const footerContent = readFileSync(
    projectFile("src/components/community-footer/communityFooterContent.ts"),
    "utf8",
  );

  assert.match(communityData, /export const persianCommunityTagline/);
  assert.match(headerContent, /hint:\s*persianCommunityTagline/);
  assert.match(footerContent, /promise:\s*persianCommunityTagline/);
});

test("the mobile menu has breathing room and does not duplicate the language switch", () => {
  const component = readFileSync(
    projectFile("src/english/components/MobileNav.tsx"),
    "utf8",
  );
  const css = readFileSync(
    projectFile("src/english/styles/components/mobile-nav.css"),
    "utf8",
  );

  assert.doesNotMatch(component, /siteLinks|ti-mobile-nav__persian|Persian site/);
  assert.match(css, /top:\s*calc\(100% \+ 1\.6rem\);/);
});
