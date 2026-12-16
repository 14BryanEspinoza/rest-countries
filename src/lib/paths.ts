/**
 * Joins an absolute path with the deployment base path.
 *
 * `base` mirrors Astro's `BASE_URL`, which always ends with a slash
 * (`/` when the site is served from the domain root).
 */
export function joinPath(base: string, path: string): string {
  const normalizedBase = base.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (normalizedPath === "/") {
    return `${normalizedBase}/`;
  }

  return `${normalizedBase}${normalizedPath}`;
}

export function withBase(path = "/"): string {
  return joinPath(import.meta.env.BASE_URL ?? "/", path);
}
