import {
  DEFAULT_SORT,
  compareCountries,
  countLabel,
  getSortOption,
  matchesFilter,
  type SortOption,
} from "@lib/explorer";

interface ExplorerItem {
  element: HTMLElement;
  searchText: string;
  region: string;
  name: string;
  population: number;
  area: number | null;
}

export function initExplorer(): void {
  const root = document.querySelector<HTMLElement>("[data-explorer]");

  if (!root) return;

  const input = root.querySelector<HTMLInputElement>("[data-explorer-query]");
  const region = root.querySelector<HTMLSelectElement>(
    "[data-explorer-region]",
  );
  const sortSelect = root.querySelector<HTMLSelectElement>(
    "[data-explorer-sort]",
  );
  const status = root.querySelector<HTMLElement>("[data-explorer-status]");
  const empty = root.querySelector<HTMLElement>("[data-explorer-empty]");
  const clear = root.querySelector<HTMLButtonElement>("[data-explorer-clear]");
  const list = root.querySelector<HTMLUListElement>("ul");
  const items: ExplorerItem[] = Array.from(
    root.querySelectorAll<HTMLElement>("[data-country]"),
    (element) => ({
      element,
      searchText: element.dataset.search ?? "",
      region: element.dataset.region ?? "",
      name: element.dataset.name ?? "",
      population: Number(element.dataset.population ?? "0"),
      area:
        element.dataset.area === undefined
          ? null
          : Number(element.dataset.area),
    }),
  );

  if (
    !input ||
    !region ||
    !sortSelect ||
    !status ||
    !empty ||
    !clear ||
    !list
  ) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const regionValues = new Set(
    Array.from(region.options, (option) => option.value),
  );
  const queryParam = params.get("q");
  const regionParam = params.get("region");
  const sortParam = params.get("sort");

  // When the URL has no value, keep whatever the browser restored on back
  // navigation instead of clobbering it with an empty string.
  const initialQuery = queryParam ?? input.value;
  const rawRegion = regionParam ?? region.value;
  const initialRegion = regionValues.has(rawRegion) ? rawRegion : "";
  const initialSort = getSortOption(sortParam ?? sortSelect.value);

  let query = initialQuery;
  let regionValue = initialRegion;
  let sort: SortOption = initialSort;
  let latestVisible = 0;
  let pendingAnnouncement = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  input.value = query;
  region.value = regionValue;
  sortSelect.value = sort.value;

  const persistUrl = (): void => {
    const url = new URL(window.location.href);

    if (query !== "") {
      url.searchParams.set("q", query);
    } else {
      url.searchParams.delete("q");
    }

    if (regionValue !== "") {
      url.searchParams.set("region", regionValue);
    } else {
      url.searchParams.delete("region");
    }

    if (sort.value !== DEFAULT_SORT) {
      url.searchParams.set("sort", sort.value);
    } else {
      url.searchParams.delete("sort");
    }

    // replaceState keeps typing and sorting out of the browser history stack.
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  };

  const scheduleSync = (announce: boolean): void => {
    pendingAnnouncement = pendingAnnouncement || announce;

    if (timer !== undefined) {
      clearTimeout(timer);
    }

    // Debouncing lets a screen reader hear one count after the user stops
    // typing instead of one announcement per keystroke.
    timer = setTimeout(() => {
      if (pendingAnnouncement) {
        status.textContent = countLabel(latestVisible);
      }

      persistUrl();
      pendingAnnouncement = false;
      timer = undefined;
    }, 300);
  };

  const applyFilter = (announce: boolean): number => {
    let visible = 0;

    for (const item of items) {
      const show = matchesFilter(item, query, regionValue);

      item.element.hidden = !show;

      if (show) visible += 1;
    }

    empty.hidden = visible > 0;
    latestVisible = visible;

    if (announce) {
      scheduleSync(true);
    }

    return visible;
  };

  const applySort = (): void => {
    const sorted = [...items].sort((a, b) => compareCountries(a, b, sort));

    // Reordering the DOM keeps tab order aligned with the visual order.
    for (const item of sorted) {
      list.append(item.element);
    }
  };

  input.addEventListener("input", () => {
    query = input.value;
    applyFilter(true);
  });

  region.addEventListener("change", () => {
    regionValue = region.value;
    applyFilter(true);
  });

  sortSelect.addEventListener("change", () => {
    sort = getSortOption(sortSelect.value);
    applySort();
    scheduleSync(false);
  });

  clear.addEventListener("click", () => {
    query = "";
    regionValue = "";
    input.value = "";
    region.value = "";
    applyFilter(true);
    input.focus();
  });

  // The initial render sets the status directly and leaves the URL untouched.
  const initialVisible = applyFilter(false);
  applySort();
  status.textContent = countLabel(initialVisible);
}
