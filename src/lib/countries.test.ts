import raw from "@data/countries.json";
import { describe, expect, it } from "vitest";

import { SUBREGION_LABELS, formatSubregion } from "./schema";
import {
  byCode,
  buildSearchText,
  countries,
  filterCountries,
  getBorderCountries,
  getCountryByCode,
} from "./countries";

describe("countries dataset", () => {
  it("loads all 250 entries", () => {
    expect(raw).toHaveLength(250);
    expect(countries).toHaveLength(250);
  });

  it("indexes every country by alpha-3 code", () => {
    expect(byCode.size).toBe(250);
  });

  it("resolves every border code", () => {
    for (const country of countries) {
      expect(getBorderCountries(country)).toHaveLength(country.borders.length);
    }
  });

  it("uses the Spanish display name", () => {
    expect(getCountryByCode("DEU")?.name).toBe("Alemania");
    expect(getCountryByCode("ESP")?.name).toBe("España");
  });

  it("keeps the English name for search", () => {
    expect(getCountryByCode("DEU")?.nameEn).toBe("Germany");
  });

  it("returns null when the country has no capital", () => {
    expect(getCountryByCode("ATA")?.capital).toBeNull();
  });

  it("returns null when the area is missing", () => {
    expect(getCountryByCode("UMI")?.area).toBeNull();
  });

  it("only exposes canonical regions", () => {
    const regions = new Set(countries.map((country) => country.region));

    for (const region of regions) {
      expect([
        "Africa",
        "Americas",
        "Asia",
        "Europe",
        "Oceania",
        "Antarctic",
      ]).toContain(region);
    }
  });
});

describe("filterCountries", () => {
  it("matches Spanish names without accents", () => {
    const result = filterCountries(countries, { query: "espana" });

    expect(result.map((country) => country.code)).toContain("ESP");
  });

  it("matches the English name too", () => {
    const result = filterCountries(countries, { query: "germany" });

    expect(result.map((country) => country.code)).toContain("DEU");
  });

  it("matches alpha codes", () => {
    const result = filterCountries(countries, { query: "esp" });

    expect(result.map((country) => country.code)).toContain("ESP");
  });

  it("filters by region", () => {
    const europe = filterCountries(countries, { region: "Europe" });

    expect(europe.length).toBeGreaterThan(0);
    expect(europe.every((country) => country.region === "Europe")).toBe(true);
  });

  it("combines query and region", () => {
    const result = filterCountries(countries, {
      query: "a",
      region: "Antarctic",
    });

    expect(result.length).toBeGreaterThan(0);
    expect(result.every((country) => country.region === "Antarctic")).toBe(
      true,
    );
  });

  it("returns every country without a filter", () => {
    expect(filterCountries(countries)).toHaveLength(250);
  });
});

describe("buildSearchText", () => {
  it("normalises every searchable field", () => {
    const germany = getCountryByCode("DEU")!;
    const haystack = buildSearchText(germany);

    expect(haystack).toContain("alemania");
    expect(haystack).toContain("germany");
    expect(haystack).toContain("deutschland");
    expect(haystack).toContain("deu");
    expect(haystack).toContain("de");
  });

  it("strips diacritics so an unaccented query still matches", () => {
    const spain = getCountryByCode("ESP")!;

    expect(buildSearchText(spain)).toContain("espana");
    expect(buildSearchText(spain)).not.toContain("españa");
  });

  it("matches the same way filterCountries does", () => {
    const haystack = buildSearchText(getCountryByCode("CIV")!);

    expect(haystack).toContain("costa de marfil");
  });
});

describe("subregions", () => {
  it("has a label for every subregion present in the dataset", () => {
    const missing = new Set<string>();

    for (const country of countries) {
      if (!(country.subregion in SUBREGION_LABELS)) {
        missing.add(country.subregion);
      }
    }

    expect([...missing]).toEqual([]);
  });

  it("falls back to the raw value for an unknown subregion", () => {
    expect(formatSubregion("Atlantis")).toBe("Atlantis");
  });
});
