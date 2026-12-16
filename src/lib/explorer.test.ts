import { describe, expect, it } from "vitest";

import {
  DEFAULT_SORT,
  SORT_OPTIONS,
  compareCountries,
  countLabel,
  getSortOption,
  matchesFilter,
  type SortableCountry,
} from "./explorer";

function country(overrides: Partial<SortableCountry>): SortableCountry {
  return {
    name: "Test",
    population: 0,
    area: 0,
    ...overrides,
  };
}

describe("explorer sorting options", () => {
  it("exposes six sort options", () => {
    expect(SORT_OPTIONS).toHaveLength(6);
  });

  it("uses unique values", () => {
    const values = SORT_OPTIONS.map((option) => option.value);

    expect(new Set(values).size).toBe(values.length);
  });

  it("resolves every option value back to the same option", () => {
    for (const option of SORT_OPTIONS) {
      expect(getSortOption(option.value)).toBe(option);
    }
  });
});

describe("getSortOption", () => {
  it("falls back to the default for null", () => {
    expect(getSortOption(null).value).toBe(DEFAULT_SORT);
  });

  it("falls back to the default for undefined", () => {
    expect(getSortOption(undefined).value).toBe(DEFAULT_SORT);
  });

  it("falls back to the default for an unknown value", () => {
    expect(getSortOption("nope").value).toBe(DEFAULT_SORT);
  });
});

describe("matchesFilter", () => {
  const spain = {
    searchText: "espana spain espana esp",
    region: "Europe",
  };

  it("matches everything when query and region are empty", () => {
    expect(matchesFilter(spain, "", "")).toBe(true);
  });

  it("matches a normalized query against the pre-normalized haystack", () => {
    expect(matchesFilter(spain, "espana", "")).toBe(true);
  });

  it("normalizes the query before matching", () => {
    expect(matchesFilter(spain, "España", "")).toBe(true);
  });

  it("rejects a non-matching query", () => {
    expect(matchesFilter(spain, "italia", "")).toBe(false);
  });

  it("rejects a region mismatch", () => {
    expect(matchesFilter(spain, "", "Asia")).toBe(false);
  });

  it("matches a region when the query is empty", () => {
    expect(matchesFilter(spain, "", "Europe")).toBe(true);
  });
});

describe("countLabel", () => {
  it("labels zero results", () => {
    expect(countLabel(0)).toBe("0 países encontrados");
  });

  it("uses the singular label for one result", () => {
    expect(countLabel(1)).toBe("1 país encontrado");
  });

  it("labels two results", () => {
    expect(countLabel(2)).toBe("2 países encontrados");
  });
});

describe("compareCountries by name", () => {
  const islandia = country({ name: "Islandia" });
  const italia = country({ name: "Italia" });

  it("orders ascending from A to Z", () => {
    const sorted = [italia, islandia].sort((a, b) =>
      compareCountries(a, b, getSortOption("name-asc")),
    );

    expect(sorted.map((item) => item.name)).toEqual(["Islandia", "Italia"]);
  });

  it("orders descending from Z to A", () => {
    const sorted = [islandia, italia].sort((a, b) =>
      compareCountries(a, b, getSortOption("name-desc")),
    );

    expect(sorted.map((item) => item.name)).toEqual(["Italia", "Islandia"]);
  });

  it("collates Spanish accents like their base letters", () => {
    const africa = country({ name: "África" });
    const albania = country({ name: "Albania" });
    const option = getSortOption("name-asc");

    expect(compareCountries(africa, albania, option)).toBeLessThan(0);
  });
});

describe("compareCountries by population", () => {
  it("puts the larger population first when descending", () => {
    const small = country({ name: "Small", population: 100 });
    const large = country({ name: "Large", population: 1000 });
    const sorted = [small, large].sort((a, b) =>
      compareCountries(a, b, getSortOption("population-desc")),
    );

    expect(sorted.map((item) => item.name)).toEqual(["Large", "Small"]);
  });
});

describe("compareCountries by area", () => {
  const known = country({ name: "Known", area: 100 });
  const unknown = country({ name: "Unknown", area: null });

  it("puts null areas last when descending", () => {
    const sorted = [unknown, known].sort((a, b) =>
      compareCountries(a, b, getSortOption("area-desc")),
    );

    expect(sorted.map((item) => item.name)).toEqual(["Known", "Unknown"]);
  });

  it("puts null areas last when ascending", () => {
    const sorted = [unknown, known].sort((a, b) =>
      compareCountries(a, b, getSortOption("area-asc")),
    );

    expect(sorted.map((item) => item.name)).toEqual(["Known", "Unknown"]);
  });

  it("compares two null areas as equal", () => {
    const otherUnknown = country({ name: "Other", area: null });

    expect(
      compareCountries(unknown, otherUnknown, getSortOption("area-asc")),
    ).toBe(0);
  });
});
