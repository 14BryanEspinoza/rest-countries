const STORAGE_KEY = "theme";

/**
 * The browser chrome colour cannot read a CSS variable, so it is mirrored from
 * the live `--page` token once the stylesheet is applied. The pre-paint script
 * in BaseLayout hardcodes the same two values because it runs before the CSS.
 */
const syncThemeColor = (): void => {
  const pageColor = getComputedStyle(document.documentElement)
    .getPropertyValue("--page")
    .trim();

  if (pageColor === "") return;

  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute("content", pageColor);
  }
};

export function initThemeToggle(): void {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");

  if (!(toggle instanceof HTMLButtonElement)) return;

  // The button label is the action ("Modo oscuro"), so the state is not also
  // exposed as aria-pressed: two contradictory signals confuse screen readers.
  syncThemeColor();

  toggle.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";

    root.dataset.theme = next;

    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the theme still applies for this session.
    }

    syncThemeColor();
  });
}
