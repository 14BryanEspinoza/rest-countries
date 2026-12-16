import rawCountries from "@data/countries.json";
import { z } from "zod";

import {
  normalizeCountry,
  rawCountrySchema,
  type Country,
  type Region,
} from "./schema";
import { normalizeText } from "./text";

const parsed = z.array(rawCountrySchema).safeParse(rawCountries);

if (!parsed.success) {
  const details = parsed.error.issues
    .slice(0, 5)
    .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`);

  throw new Error(`Invalid countries dataset:\n${details.join("\n")}`);
}

export const countries: Country[] = parsed.data
  .map(normalizeCountry)
  .sort((a, b) => a.name.localeCompare(b.name, "es"));

export const byCode = new Map(
  countries.map((country) => [country.code, country]),
);

/**
 * Builds the haystack used by the client-side search, normalised once at build
 * time so the browser only has to normalise the query itself.
 */
export function buildSearchText(country: Country): string {
  return normalizeText(
    [
      country.name,
      country.nameEn,
      country.nativeName,
      country.code,
      country.alpha2,
    ].join(" "),
  );
}

export function getCountryByCode(code: string): Country | undefined {
  return byCode.get(code.toUpperCase());
}

export function getBorderCountries(country: Country): Country[] {
  return country.borders
    .map((code) => byCode.get(code))
    .filter((border): border is Country => border !== undefined);
}

export interface CountryFilter {
  query?: string;
  region?: Region | null;
}

export function filterCountries(
  list: Country[],
  { query = "", region = null }: CountryFilter = {},
): Country[] {
  const needle = normalizeText(query);

  return list.filter((country) => {
    if (region !== null && country.region !== region) return false;
    if (!needle) return true;

    return (
      normalizeText(country.name).includes(needle) ||
      normalizeText(country.nameEn).includes(needle) ||
      normalizeText(country.nativeName).includes(needle) ||
      country.code.toLowerCase() === needle ||
      country.alpha2.toLowerCase() === needle
    );
  });
}
