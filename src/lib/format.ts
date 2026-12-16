import type { Currency, Language } from "./schema";

const numberFormatter = new Intl.NumberFormat("es");
const currencyNames = new Intl.DisplayNames(["es"], { type: "currency" });
const languageNames = new Intl.DisplayNames(["es"], { type: "language" });

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatPopulation(value: number): string {
  return numberFormatter.format(value);
}

export function formatArea(value: number | null): string {
  return value === null ? "—" : `${numberFormatter.format(value)} km²`;
}

/**
 * Resolves a code through `Intl.DisplayNames`. Unknown-but-well-formed codes are
 * echoed back unchanged, and structurally invalid ones throw `RangeError`, so
 * both cases fall back to the dataset name instead of leaking a raw code.
 */
function resolveName(
  display: Intl.DisplayNames,
  code: string | undefined,
): string | undefined {
  if (!code) return undefined;

  try {
    const name = display.of(code);

    if (!name || name.toLowerCase() === code.toLowerCase()) return undefined;

    return name;
  } catch {
    return undefined;
  }
}

export function formatCurrencyName(currency: Currency): string {
  return resolveName(currencyNames, currency.code) ?? currency.name;
}

export function formatLanguageName(language: Language): string {
  return (
    resolveName(languageNames, language.iso639_1) ??
    resolveName(languageNames, language.iso639_2) ??
    language.name
  );
}

export function formatCurrencyList(currencies: Currency[]): string {
  if (currencies.length === 0) return "—";

  return currencies
    .map((currency) => `${formatCurrencyName(currency)} (${currency.symbol})`)
    .join(", ");
}

export function formatLanguageList(languages: Language[]): string {
  return languages.map(formatLanguageName).join(", ");
}
