import { describe, expect, it } from "vitest";

import { normalizeText } from "./text";

describe("normalizeText", () => {
  it("lowercases and trims", () => {
    expect(normalizeText("  ESPAÑA  ")).toBe("espana");
  });

  it("strips diacritics", () => {
    expect(normalizeText("África")).toBe("africa");
    expect(normalizeText("Réunion")).toBe("reunion");
  });
});
