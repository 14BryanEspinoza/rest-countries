import type { Country } from "./schema";

/**
 * Language tagging for native country names (WCAG 3.1.2 "Language of Parts").
 *
 * The site voice is Spanish (`<html lang="es">`), so a native name written in a
 * non-Latin script (Cyrillic, Han, Hangul, Arabic…) is read aloud with Spanish
 * phonetics unless it carries its own `lang`. Screen readers then produce
 * gibberish such as "Rossiya" read letter by letter.
 *
 * Instead of keeping a hand-maintained language table (which drifts as the
 * dataset changes), we classify the string by Unicode block and then pick the
 * country's own language whose `nativeName` uses that same script. The dataset
 * is the source of truth, so a new script in the data needs no code change.
 *
 * Latin-script native names are reported as `null` on purpose: "Deutschland"
 * read with Spanish phonetics is close enough for a screen reader, and guessing
 * a specific language tag for every Latin name would be a guess, not a fact.
 */

export type Script =
  | "latin"
  | "cyrillic"
  | "han"
  | "kana"
  | "hangul"
  | "arabic"
  | "hebrew"
  | "greek"
  | "armenian"
  | "georgian"
  | "devanagari"
  | "thai"
  | "lao"
  | "khmer"
  | "sinhala"
  | "bengali"
  | "ethiopic";

/**
 * Unicode block ranges, checked in order; the first match wins. Latin is the
 * fallback because it has no single contiguous block to test for.
 */
const SCRIPT_PATTERNS: ReadonlyArray<readonly [Script, RegExp]> = [
  ["cyrillic", /[\u0400-\u04FF\u0500-\u052F]/],
  ["han", /[\u4E00-\u9FFF\u3400-\u4DBF]/],
  ["kana", /[\u3040-\u30FF]/],
  ["hangul", /[\uAC00-\uD7AF\u1100-\u11FF]/],
  ["arabic", /[\u0600-\u06FF\u0750-\u077F]/],
  ["hebrew", /[\u0590-\u05FF]/],
  ["greek", /[\u0370-\u03FF]/],
  ["armenian", /[\u0530-\u058F]/],
  ["georgian", /[\u10A0-\u10FF]/],
  ["devanagari", /[\u0900-\u097F]/],
  ["thai", /[\u0E00-\u0E7F]/],
  ["lao", /[\u0E80-\u0EFF]/],
  ["khmer", /[\u1780-\u17FF]/],
  ["sinhala", /[\u0D80-\u0DFF]/],
  ["bengali", /[\u0980-\u09FF]/],
  ["ethiopic", /[\u1200-\u137F]/],
];

export function detectScript(text: string): Script {
  for (const [script, pattern] of SCRIPT_PATTERNS) {
    if (pattern.test(text)) return script;
  }

  return "latin";
}

/** BCP-47 tag for the native name, or null when it cannot be determined safely. */
export function getNativeLanguageTag(country: Country): string | null {
  const script = detectScript(country.nativeName);

  // Latin-script names stay untagged: readable by a Spanish voice, and any tag
  // we picked would be a guess.
  if (script === "latin") return null;

  const language = country.languages.find(
    (candidate) =>
      detectScript(candidate.nativeName ?? "") === script &&
      (candidate.iso639_1 !== undefined || candidate.iso639_2 !== undefined),
  );

  if (!language) return null;

  return language.iso639_1 ?? language.iso639_2 ?? null;
}

const RTL_PREFIXES = ["ar", "he", "fa", "ur", "ps", "sd"] as const;

export function isRtlLanguage(tag: string | null): boolean {
  if (!tag) return false;

  return RTL_PREFIXES.some(
    (prefix) => tag === prefix || tag.startsWith(`${prefix}-`),
  );
}
