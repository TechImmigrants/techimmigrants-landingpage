import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
import { testimonials } from "../src/data/testimonials.ts";
import { joinPath } from "../src/join/content.ts";
import {
  atLeast, botHref, botSectionId, botUrl, joinHref, topics, videoImage,
} from "../src/persian-home/content.ts";

const projectFile = (path: string) => new URL(`../${path}`, import.meta.url);

function source(path: string) {
  const file = projectFile(path);
  return existsSync(file) ? readFileSync(file, "utf8") : "";
}

test("the Persian homepage opens with the film and ends with the invitation to join", () => {
  const index = source("src/pages/Index.tsx");
  const order = [...index.matchAll(/^ +<([A-Z]\w+) \/>/gm)].map(([, name]) => name);

  assert.deepEqual(order, [
    "Navbar",
    "FilmHero",
    "NextLive",
    "ResumeBot",
    "TopicPicker",
    "Stories",
    "LivesTeaser",
    "TestimonialsSection",
    "JoinBand",
    "Footer",
  ]);
  assert.equal(joinHref, joinPath.fa);
});

test("every section that left the Persian homepage has a page and a working old link", () => {
  const index = source("src/pages/Index.tsx");
  const routes = source("src/PersianRoutes.tsx");
  const navigation = source("src/components/landing/persianInstitutionalContent.ts");
  const community = source("src/pages/Community.tsx");

  for (const page of ["lives", "resources", "community", "guest"]) {
    assert.match(routes, new RegExp(`path="/${page}"`));
    assert.match(navigation, new RegExp(`href: "/fa/${page}"`));
  }
  assert.doesNotMatch(navigation, /\/fa\/#/);
  for (const anchor of ["interviews", "resources", "community", "reach", "feedback", "donation"]) {
    assert.match(index, new RegExp(`"#${anchor}": "/`));
  }
  for (const section of ["CommunitySection", "PersianImpact", "DonationSection", "FeedbackSection"]) {
    assert.match(community, new RegExp(`<${section} />`));
  }
});

test("the menu leads to the résumé bot's part of the homepage, which opens the bot", () => {
  const navigation = source("src/components/landing/persianInstitutionalContent.ts");
  const band = source("src/persian-home/ResumeBot.tsx");

  // The one item of the menu that is a part of the homepage and not a page.
  assert.equal(botHref, `/fa/#${botSectionId}`);
  assert.match(navigation, /href: botHref, badge: bot\.menuBadge/);
  assert.match(band, /id=\{botSectionId\}/);
  // Without this, the link opens the top of the homepage from every other page.
  assert.match(source("src/pages/Index.tsx"), /useHashSection\(\)/);

  assert.match(band, /href=\{botUrl\}/);
  assert.match(botUrl, /^https:\/\/t\.me\/\w{5,32}$/);
});

test("every picture and film the Persian homepage names is in the site", () => {
  const files = [
    ...topics.flatMap((topic) => topic.videos.map(({ youtubeId }) => videoImage(youtubeId))),
    ...testimonials.flatMap(({ id }) => [".mp4", ".jpg", ".fa.vtt"].map((end) => `/members/${id}${end}`)),
    "/home/intro-v10-720p.mp4",
    "/home/intro-v10-1080p.mp4",
    "/home/intro-cover.jpg",
    "/home/intro-v10.fa.vtt",
    "/og-image-fa.jpg",
  ];
  for (const file of files) assert.ok(existsSync(projectFile(`public${file}`)), file);

  // Cloudflare Pages refuses files over 25 MB.
  assert.ok(statSync(projectFile("public/home/intro-v10-1080p.mp4")).size < 25_000_000);
  // Phones, often on a slow connection, get this one.
  assert.ok(statSync(projectFile("public/home/intro-v10-720p.mp4")).size < 10_000_000);
});

test("the interview and country counts on the Persian homepage are true", () => {
  const interviews = JSON.parse(source("src/data/interviews.json"));
  const countries = new Set(interviews.flatMap(({ country }) => country ?? []));

  assert.ok(interviews.length >= atLeast.interviews);
  assert.ok(countries.size >= atLeast.countries);
});

test("the Persian navbar uses the shared glass header without the legacy menu", () => {
  const navbar = source("src/components/landing/Navbar.tsx");

  assert.match(navbar, /<SiteHeader/);
  assert.match(navbar, /className="ti-theme ti-theme--fa ti-header--standalone"/);
  assert.doesNotMatch(navbar, /useState|bg-card\/95|<Button/);
});

test("the English institutional tokens can be applied without the English page reset", () => {
  const palette = source("src/english/styles/tokens/palette.css");
  const scale = source("src/english/styles/tokens/scale.css");
  const semantic = source("src/english/styles/tokens/semantic.css");
  const reset = source("src/english/styles/base/reset.css");

  assert.match(palette, /:where\(\.ti, \.ti-theme\)/);
  assert.match(scale, /:where\(\.ti, \.ti-theme\)/);
  assert.match(semantic, /:where\(\.ti, \.ti-theme\)/);
  assert.match(reset, /\.ti-theme--fa/);
});
