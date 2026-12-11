import { normalizeText } from "@lib/text";

export function initExplorer(): void {
  const root = document.querySelector<HTMLElement>("[data-explorer]");

  if (!root) return;

  const input = root.querySelector<HTMLInputElement>("[data-explorer-query]");
  const region = root.querySelector<HTMLSelectElement>(
    "[data-explorer-region]",
  );
  const status = root.querySelector<HTMLElement>("[data-explorer-status]");
  const empty = root.querySelector<HTMLElement>("[data-explorer-empty]");
  const items = Array.from(
    root.querySelectorAll<HTMLElement>("[data-country]"),
  );

  if (!input || !region || !empty) return;

  const apply = () => {
    const needle = normalizeText(input.value);
    const selectedRegion = region.value;
    let visible = 0;

    for (const item of items) {
      const matchesRegion =
        selectedRegion === "" || item.dataset.region === selectedRegion;
      const matchesQuery =
        needle === "" || (item.dataset.search ?? "").includes(needle);
      const show = matchesRegion && matchesQuery;

      item.hidden = !show;

      if (show) visible += 1;
    }

    empty.hidden = visible > 0;

    if (status) {
      status.textContent =
        visible === 1 ? "1 país encontrado" : `${visible} países encontrados`;
    }
  };

  input.addEventListener("input", apply);
  region.addEventListener("change", apply);

  // Browsers restore form values on back navigation, so re-apply the state.
  apply();
}
