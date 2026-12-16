import { describe, expect, it } from "vitest";

import { REGIONS, normalizeRegion } from "./schema";

describe("normalizeRegion", () => {
  it("keeps the five standard regions", () => {
    for (const region of ["Africa", "Americas", "Asia", "Europe", "Oceania"]) {
      expect(normalizeRegion(region)).toBe(region);
    }
  });

  it("folds the Antarctic variants", () => {
    expect(normalizeRegion("Antarctic")).toBe("Antarctic");
    expect(normalizeRegion("Antarctic Ocean")).toBe("Antarctic");
    expect(normalizeRegion("Polar")).toBe("Antarctic");
  });

  it("exposes only the six canonical regions", () => {
    expect(REGIONS).toHaveLength(6);
  });

  it("throws on an unknown region", () => {
    expect(() => normalizeRegion("Atlantis")).toThrow(/Unknown region/);
  });
});
