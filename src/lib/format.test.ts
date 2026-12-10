import { describe, expect, it } from "vitest";

import { formatArea, formatNumber, formatPopulation } from "./format";

describe("format helpers", () => {
  it("formats numbers with Spanish separators", () => {
    expect(formatNumber(40218234)).toBe("40.218.234");
  });

  it("formats populations", () => {
    expect(formatPopulation(40218234)).toBe("40.218.234");
  });

  it("formats areas in square kilometres", () => {
    expect(formatArea(652230)).toBe("652.230 km²");
  });

  it("renders a dash for an unknown area", () => {
    expect(formatArea(null)).toBe("—");
  });
});
