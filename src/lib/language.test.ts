import { describe, expect, it } from "vitest";

import { countries } from "./countries";
import { detectScript, getNativeLanguageTag, isRtlLanguage } from "./language";

function countryByCode(code: string) {
  const country = countries.find((candidate) => candidate.code === code);

  if (!country) throw new Error(`Missing country in dataset: ${code}`);

  return country;
}

describe("getNativeLanguageTag", () => {
  it("reads the language tag from the script of the native name", () => {
    expect(getNativeLanguageTag(countryByCode("RUS"))).toBe("ru");
    expect(getNativeLanguageTag(countryByCode("JPN"))).toBe("ja");
    expect(getNativeLanguageTag(countryByCode("KOR"))).toBe("ko");
    expect(getNativeLanguageTag(countryByCode("IND"))).toBe("hi");
    expect(getNativeLanguageTag(countryByCode("GRC"))).toBe("el");
    expect(getNativeLanguageTag(countryByCode("KAZ"))).toBe("kk");
  });

  it("skips languages written in another script", () => {
    // English is listed first, Chinese second: only the Han entry may match.
    expect(getNativeLanguageTag(countryByCode("HKG"))).toBe("zh");
  });

  it("returns null for latin-script native names", () => {
    expect(getNativeLanguageTag(countryByCode("DEU"))).toBeNull();
  });

  it("returns null when no language uses the native script", () => {
    // The dataset lists only Spanish for Western Sahara, whose native name is
    // written in Arabic script.
    expect(getNativeLanguageTag(countryByCode("ESH"))).toBeNull();
  });

  it("resolves every non-latin native name except Western Sahara", () => {
    const unresolved = countries
      .filter((country) => detectScript(country.nativeName) !== "latin")
      .filter((country) => getNativeLanguageTag(country) === null)
      .map((country) => country.name);

    // `country.name` is the Spanish label from the dataset, hence
    // "Sahara Occidental" instead of "Western Sahara".
    expect(unresolved).toEqual(["Sahara Occidental"]);
  });
});

describe("isRtlLanguage", () => {
  it("detects right-to-left languages", () => {
    expect(isRtlLanguage("ar")).toBe(true);
    expect(isRtlLanguage("he")).toBe(true);
    expect(isRtlLanguage("fa")).toBe(true);
    expect(isRtlLanguage("ar-EG")).toBe(true);
  });

  it("rejects other tags and missing tags", () => {
    expect(isRtlLanguage("ru")).toBe(false);
    expect(isRtlLanguage(null)).toBe(false);
  });
});
