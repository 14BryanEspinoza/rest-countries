// Filtering and sorting decisions live here so they can be tested without a DOM;
// src/scripts/explorer.ts is only the DOM glue that applies these decisions.

import { normalizeText } from "@lib/text";

export type SortKey = "name" | "population" | "area";
export type SortDirection = "asc" | "desc";

export interface SortOption {
  value: string;
  label: string;
  key: SortKey;
  direction: SortDirection;
}

export interface FilterInput {
  searchText: string;
  region: string;
}

export interface SortableCountry {
  name: string;
  population: number;
  area: number | null;
}

export const DEFAULT_SORT = "name-asc";

export const SORT_OPTIONS: readonly SortOption[] = [
  {
    value: "name-asc",
    label: "Nombre (A–Z)",
    key: "name",
    direction: "asc",
  },
  {
    value: "name-desc",
    label: "Nombre (Z–A)",
    key: "name",
    direction: "desc",
  },
  {
    value: "population-desc",
    label: "Población (mayor a menor)",
    key: "population",
    direction: "desc",
  },
  {
    value: "population-asc",
    label: "Población (menor a mayor)",
    key: "population",
    direction: "asc",
  },
  {
    value: "area-desc",
    label: "Superficie (mayor a menor)",
    key: "area",
    direction: "desc",
  },
  {
    value: "area-asc",
    label: "Superficie (menor a mayor)",
    key: "area",
    direction: "asc",
  },
];

const collator = new Intl.Collator("es");

export function getSortOption(value: string | null | undefined): SortOption {
  const fallback =
    SORT_OPTIONS.find((option) => option.value === DEFAULT_SORT) ??
    SORT_OPTIONS[0];

  if (!value) return fallback;

  return SORT_OPTIONS.find((option) => option.value === value) ?? fallback;
}

export function matchesFilter(
  input: FilterInput,
  query: string,
  region: string,
): boolean {
  if (region !== "" && input.region !== region) return false;

  const needle = normalizeText(query);

  if (needle === "") return true;

  return input.searchText.includes(needle);
}

export function compareCountries(
  a: SortableCountry,
  b: SortableCountry,
  option: SortOption,
): number {
  const sign = option.direction === "asc" ? 1 : -1;

  if (option.key === "name") {
    return collator.compare(a.name, b.name) * sign;
  }

  if (option.key === "population") {
    return (a.population - b.population) * sign;
  }

  // Unknown areas always go last, regardless of sort direction.
  if (a.area === null && b.area === null) return 0;
  if (a.area === null) return 1;
  if (b.area === null) return -1;

  return (a.area - b.area) * sign;
}

export function countLabel(count: number): string {
  return count === 1 ? "1 país encontrado" : `${count} países encontrados`;
}
