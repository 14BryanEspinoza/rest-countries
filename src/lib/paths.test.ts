import { describe, expect, it } from "vitest";

import { joinPath } from "./paths";

describe("joinPath", () => {
  it("keeps the root inside a base path", () => {
    expect(joinPath("/rest-countries/", "/")).toBe("/rest-countries/");
  });

  it("appends nested paths to the base", () => {
    expect(joinPath("/rest-countries/", "/country/deu")).toBe(
      "/rest-countries/country/deu",
    );
  });

  it("normalises a missing leading slash", () => {
    expect(joinPath("/rest-countries/", "country/deu")).toBe(
      "/rest-countries/country/deu",
    );
  });

  it("works from the domain root", () => {
    expect(joinPath("/", "/")).toBe("/");
    expect(joinPath("/", "/country/deu")).toBe("/country/deu");
  });

  it("tolerates a base without a trailing slash", () => {
    expect(joinPath("/rest-countries", "/country/deu")).toBe(
      "/rest-countries/country/deu",
    );
  });
});
