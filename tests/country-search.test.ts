import assert from "node:assert/strict";
import { test } from "node:test";
import { countryFromText, countryList, searchCountries } from "../src/join/countrySearch.ts";

const fa = countryList("fa");
const en = countryList("en");

test("finds a country by its Persian, English or everyday name on both pages", () => {
  const names: Record<string, string[]> = {
    DE: ["آلمان", "المان", "Germany", "germ"],
    US: ["آمریکا", "امریکا", "USA", "america", "United States"],
    GB: ["انگلیس", "بریتانیا", "UK", "england"],
    TR: ["ترکیه", "تركيه", "Turkey", "turkiye"],
    NL: ["هلند", "Holland", "netherlands"],
    AE: ["امارات", "uae"],
    IR: ["ایران", "ايران", "iran"],
    FI: ["فنلاند", "Finland"],
  };
  for (const [code, typed] of Object.entries(names)) {
    for (const text of typed) {
      assert.equal(searchCountries(fa, text)[0]?.code, code, `fa: ${text}`);
      assert.equal(searchCountries(en, text)[0]?.code, code, `en: ${text}`);
    }
  }
});

test("fills in a country only when the text can mean just one", () => {
  assert.equal(countryFromText(en, " germany ")?.code, "DE");
  assert.equal(countryFromText(en, "uk")?.code, "GB");
  for (const text of ["", "a", "xyz", "؟"]) assert.equal(countryFromText(en, text), undefined, text);
});
