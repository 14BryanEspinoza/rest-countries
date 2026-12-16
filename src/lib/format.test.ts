import { describe, expect, it } from "vitest";

import {
  formatArea,
  formatCurrencyList,
  formatLanguageList,
  formatNumber,
  formatPopulation,
} from "./format";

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

describe("formatCurrencyList", () => {
  it("uses the Spanish currency name with its symbol", () => {
    expect(
      formatCurrencyList([{ code: "EUR", name: "Euro", symbol: "€" }]),
    ).toBe("euro (€)");
  });

  it("joins several currencies", () => {
    expect(
      formatCurrencyList([
        { code: "USD", name: "United States dollar", symbol: "$" },
        { code: "EUR", name: "Euro", symbol: "€" },
      ]),
    ).toBe("dólar estadounidense ($), euro (€)");
  });

  it("falls back to the dataset name for an unknown code", () => {
    expect(
      formatCurrencyList([{ code: "ZZZ", name: "Test Dollar", symbol: "T$" }]),
    ).toBe("Test Dollar (T$)");
  });

  it("renders a dash when the country has no currency", () => {
    expect(formatCurrencyList([])).toBe("—");
  });
});

describe("formatLanguageList", () => {
  it("translates ISO 639-1 codes", () => {
    expect(
      formatLanguageList([
        { name: "Dutch", nativeName: "Nederlands", iso639_1: "nl" },
        { name: "French", nativeName: "français", iso639_1: "fr" },
      ]),
    ).toBe("neerlandés, francés");
  });

  it("falls back to ISO 639-2 when 639-1 is missing", () => {
    expect(
      formatLanguageList([
        { name: "Tigre", nativeName: "ትግረ", iso639_2: "tig" },
      ]),
    ).toBe("tigré");
  });

  it("keeps the dataset name when the code is unknown", () => {
    expect(
      formatLanguageList([
        { name: "Kunama", nativeName: "Kunama", iso639_2: "kun" },
      ]),
    ).toBe("Kunama");
  });
});
