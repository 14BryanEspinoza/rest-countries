const STORAGE_KEY = "theme";

export function initThemeToggle(): void {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");

  if (!(toggle instanceof HTMLButtonElement)) return;

  const sync = () => {
    toggle.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
  };

  sync();

  toggle.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";

    root.dataset.theme = next;

    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the theme still applies for this session.
    }

    sync();
  });
}
