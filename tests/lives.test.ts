import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
import interviews from "../src/data/interviews.json" with { type: "json" };
import { guestTotals, livesTeaser } from "../src/lives/content.ts";
import {
  countGuests,
  countries,
  fields,
  filterGuests,
  guests,
  liveTitle,
  matchingTitle,
  livesIn,
  type Country,
} from "../src/lives/guests.ts";
import {
  clusterGuests,
  detailLevel,
  faceSize,
  isOnMap,
  livingIn,
  placeClusters,
  shapes,
  viewOf,
} from "../src/lives/mapLayout.ts";

const everything = { text: "", country: "", year: "", field: "" };
const projectFile = (path: string) => new URL(`../${path}`, import.meta.url);

test("every guest is complete and has the photo the list promises", () => {
  assert.equal(new Set(guests.map(({ id }) => id)).size, guests.length);

  for (const guest of guests) {
    assert.ok(guest.country === null || guest.country === "IR" || guest.country in countries, guest.id);
    assert.ok(guest.field === null || guest.field in fields, guest.id);
    assert.ok(guest.lives.length > 0, guest.id);
    guest.lives.forEach(({ youtubeId, year }, index) => {
      assert.ok(youtubeId === null || /^[\w-]{11}$/.test(youtubeId), guest.id);
      assert.ok(year >= 2020 && (index === 0 || year <= guest.lives[index - 1].year), guest.id);
    });
  }

  const photos = guests.filter(({ photo }) => photo).map(({ id }) => `${id}.webp`);
  assert.deepEqual(readdirSync(projectFile("public/lives")).sort(), photos.sort());
});

test("people whose only video is private are not named", () => {
  for (const guest of guests) {
    if (guest.lives.some(({ youtubeId }) => youtubeId)) assert.ok(guest.name, guest.id);
    else assert.deepEqual([guest.name, guest.role, guest.company, guest.photo], [null, null, null, false]);
  }
});

test("the guest and country counts are true, and the host is not counted", () => {
  const homes = new Set(guests.map(({ country }) => country).filter(isOnMap));

  assert.equal(countGuests(guests), guestTotals.guests);
  assert.equal(homes.size, guestTotals.countries);
  assert.deepEqual([...homes].sort(), Object.keys(shapes).sort());
  assert.equal(guests.length, guestTotals.guests + guests.filter(({ host }) => host).length);
});

test("the homepage shows the countries with the most guests and people who live there", () => {
  const largest = (Object.keys(countries) as Country[])
    .map((code) => ({ code, guests: countGuests(livingIn(guests, code)) }))
    .sort((a, b) => b.guests - a.guests)
    .slice(0, livesTeaser.countries.length);

  assert.deepEqual(
    livesTeaser.countries.map(({ code, guests }) => ({ code, guests })),
    largest,
  );
  for (const { code, name, faces } of livesTeaser.countries) {
    assert.equal(name, countries[code]);
    for (const id of faces) {
      assert.equal(guests.find((guest) => guest.id === id)?.country, code, id);
      assert.ok(existsSync(projectFile(`public/lives/${id}.webp`)), id);
    }
  }
});

test("filters narrow the list and work together", () => {
  const inSweden = filterGuests({ ...everything, country: "SE" });
  const swedenIn2023 = filterGuests({ ...everything, country: "SE", year: "2023" });

  assert.equal(filterGuests(everything).length, guests.length);
  assert.ok(inSweden.length > 0 && inSweden.every(({ country }) => country === "SE"));
  assert.ok(swedenIn2023.length > 0 && swedenIn2023.length < inSweden.length);
  assert.ok(swedenIn2023.every((guest) => livesIn(guest, "2023").length > 0));
  assert.equal(filterGuests({ ...everything, text: "no such person" }).length, 0);
});

test("search ignores Arabic letters, half spaces and which digits people type", () => {
  const search = (text: string) => filterGuests({ ...everything, text }).map(({ id }) => id);

  assert.ok(search("سحر پاک سرشت").includes("host-sahar"));
  assert.deepEqual(search("هلر جيمي".split(" ").reverse().join(" ")), search("جیمی هلر"));
  assert.ok(search("2024").length > 0);
  for (const year of ["۲۰۲۴", "٢٠٢٤"]) assert.deepEqual(search(year), search("2024"));
  assert.ok(search("المان").length > 0);
  for (const country of ["آلمان", "ألمان"]) assert.deepEqual(search(country), search("المان"));
});

test("search finds video titles, and every word has to match", () => {
  const search = (text: string) => filterGuests({ ...everything, text });
  const matches = search("چهار پیشنهاد کاری");

  assert.deepEqual(matches.map(({ id }) => id), ["096"]);
  assert.deepEqual(search("کاری  چهار پیشنهاد"), matches);
  assert.match(matchingTitle(matches[0].lives[0], "پیشنهاد کاری") ?? "", /چهار پیشنهاد کاری در هلند/);
  assert.equal(matchingTitle(matches[0].lives[0], ""), undefined);
  assert.deepEqual(search("بک‌اند آلمان"), search("المان بک اند"));
  assert.ok(search("بک‌اند آلمان").length < search("آلمان").length);
});

test("every interview is on a guest's card, except the one nobody could name", () => {
  const shown = new Set(guests.flatMap(({ lives }) => lives.map(({ youtubeId }) => youtubeId)));
  const missing = interviews.filter(({ youtubeId }) => !shown.has(youtubeId));

  assert.deepEqual(missing.map(({ youtubeId }) => youtubeId), ["1GCMxh8788A"]);
  assert.equal(liveTitle({ youtubeId: "HfEvIuUvF2Q", year: 2021 }), undefined);
});

test("every guest with a known country is on the map once, and clusters don't overlap", () => {
  for (const size of [{ width: 1180, height: 600 }, { width: 375, height: 530 }]) {
    const phone = size.width < 700;
    for (const area of ["world", "europe"] as const) {
      const view = viewOf(area, size);
      const level = detailLevel(view.zoom, phone);
      const clusters = clusterGuests(guests, level, phone);
      const total = clusters.reduce((sum, { faces, hidden }) => sum + faces.length + hidden, 0);
      assert.equal(total, guests.filter(({ country }) => isOnMap(country)).length);

      const inView = placeClusters(clusters, view, size, faceSize(level, phone));
      if (area === "world") assert.equal(inView.length, clusters.length);
      for (const [index, a] of inView.entries()) {
        for (const b of inView.slice(index + 1)) {
          const x = (a.width + b.width) / 2 - Math.abs(a.x - b.x);
          const y = (a.height + b.height) / 2 - Math.abs(a.y - b.y);
          assert.ok(Math.min(x, y) < 12, `${a.name} and ${b.name} overlap by ${Math.min(x, y)}px`);
        }
      }
    }
  }
});

test("the lives page shows the film, and its files are small enough to publish", () => {
  assert.match(readFileSync(projectFile("src/lives/LivesPage.tsx"), "utf8"), /<LivesFilm \/>/);
  for (const file of ["wide.mp4", "tall.mp4", "wide.jpg", "tall.jpg", "fa.vtt"]) {
    // Cloudflare refuses files over 25 MB.
    assert.ok(statSync(projectFile(`public/lives-film/${file}`)).size < 25_000_000, file);
  }
});
