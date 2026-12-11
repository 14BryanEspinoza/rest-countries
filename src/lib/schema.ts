import { z } from "zod";

const currencySchema = z.object({
  code: z.string(),
  name: z.string(),
  symbol: z.string(),
});

const languageSchema = z.object({
  iso639_1: z.string().optional(),
  iso639_2: z.string(),
  name: z.string(),
  nativeName: z.string().optional(),
});

const regionalBlocSchema = z.object({
  acronym: z.string(),
  name: z.string(),
});

/**
 * Shape of a single entry in `src/data/countries.json` (REST Countries v2).
 * Optional fields are the ones the upstream dataset omits for some entries.
 */
export const rawCountrySchema = z.object({
  name: z.string(),
  topLevelDomain: z.array(z.string()),
  alpha2Code: z.string(),
  alpha3Code: z.string(),
  callingCodes: z.array(z.string()),
  capital: z.string().optional(),
  altSpellings: z.array(z.string()).optional().default([]),
  subregion: z.string(),
  region: z.string(),
  population: z.number(),
  latlng: z.array(z.number()).optional().default([]),
  demonym: z.string(),
  area: z.number().optional(),
  gini: z.number().optional(),
  timezones: z.array(z.string()),
  borders: z.array(z.string()).optional().default([]),
  nativeName: z.string(),
  numericCode: z.string(),
  flags: z.object({ svg: z.string(), png: z.string() }),
  currencies: z.array(currencySchema).optional().default([]),
  languages: z.array(languageSchema),
  translations: z.record(z.string(), z.string()),
  flag: z.string(),
  regionalBlocs: z.array(regionalBlocSchema).optional().default([]),
  cioc: z.string().optional(),
  independent: z.boolean(),
});

export type RawCountry = z.infer<typeof rawCountrySchema>;

export const REGIONS = [
  "Africa",
  "Americas",
  "Asia",
  "Europe",
  "Oceania",
  "Antarctic",
] as const;

export type Region = (typeof REGIONS)[number];

const REGION_BY_SOURCE: Partial<Record<string, Region>> = {
  Africa: "Africa",
  Americas: "Americas",
  Asia: "Asia",
  Europe: "Europe",
  Oceania: "Oceania",
  Antarctic: "Antarctic",
  "Antarctic Ocean": "Antarctic",
  Polar: "Antarctic",
};

export const REGION_LABELS: Record<Region, string> = {
  Africa: "África",
  Americas: "Américas",
  Asia: "Asia",
  Europe: "Europa",
  Oceania: "Oceanía",
  Antarctic: "Antártida",
};

export const SUBREGION_LABELS: Record<string, string> = {
  Antarctic: "Antártida",
  Antarctica: "Antártida",
  "Australia and New Zealand": "Australia y Nueva Zelanda",
  Caribbean: "Caribe",
  "Central America": "Centroamérica",
  "Central Asia": "Asia Central",
  "Central Europe": "Europa Central",
  "Eastern Africa": "África Oriental",
  "Eastern Asia": "Asia Oriental",
  "Eastern Europe": "Europa Oriental",
  Melanesia: "Melanesia",
  Micronesia: "Micronesia",
  "Middle Africa": "África Central",
  "North America": "América del Norte",
  "Northern Africa": "África del Norte",
  "Northern America": "América Septentrional",
  "Northern Europe": "Europa Septentrional",
  Polynesia: "Polinesia",
  "South America": "América del Sur",
  "South Antarctic Ocean": "Océano Antártico Sur",
  "South-Eastern Asia": "Asia Sudoriental",
  "Southern Africa": "África Austral",
  "Southern Asia": "Asia Meridional",
  "Southern Europe": "Europa Meridional",
  "Western Africa": "África Occidental",
  "Western Asia": "Asia Occidental",
  "Western Europe": "Europa Occidental",
};

export function formatSubregion(subregion: string): string {
  return SUBREGION_LABELS[subregion] ?? subregion;
}

export function normalizeRegion(region: string): Region {
  const normalized = REGION_BY_SOURCE[region];

  if (!normalized) {
    throw new Error(`Unknown region: ${region}`);
  }

  return normalized;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
}

export interface Language {
  name: string;
  nativeName: string;
  iso639_1?: string;
  iso639_2?: string;
}

export interface Country {
  code: string;
  alpha2: string;
  name: string;
  nameEn: string;
  nativeName: string;
  region: Region;
  subregion: string;
  capital: string | null;
  population: number;
  area: number | null;
  flagEmoji: string;
  flagSvg: string;
  flagPng: string;
  borders: string[];
  currencies: Currency[];
  languages: Language[];
  timezones: string[];
  tld: string[];
  demonym: string;
  independent: boolean;
}

export function normalizeCountry(raw: RawCountry): Country {
  return {
    code: raw.alpha3Code,
    alpha2: raw.alpha2Code,
    name: raw.translations.es || raw.name,
    nameEn: raw.name,
    nativeName: raw.nativeName,
    region: normalizeRegion(raw.region),
    subregion: raw.subregion,
    capital: raw.capital ?? null,
    population: raw.population,
    area: raw.area ?? null,
    flagEmoji: raw.flag,
    flagSvg: raw.flags.svg,
    flagPng: raw.flags.png,
    borders: raw.borders,
    currencies: raw.currencies,
    languages: raw.languages.map((language) => ({
      name: language.name,
      nativeName: language.nativeName ?? language.name,
      iso639_1: language.iso639_1,
      iso639_2: language.iso639_2,
    })),
    timezones: raw.timezones,
    tld: raw.topLevelDomain,
    demonym: raw.demonym,
    independent: raw.independent,
  };
}
