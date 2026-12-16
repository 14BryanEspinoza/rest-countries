export const SITE = {
  name: "Rest Countries",
  title: "Rest Countries — Explorador de países",
  description:
    "Explorá los 250 países del mundo: población, región, capital, moneda e idiomas, con búsqueda y filtro por región.",
  locale: "es_ES",
  author: "Bryan Espinoza",
  /**
   * 1200×630 is the size social cards crop to, and `site.test.ts` fails if the
   * file on disk drifts from these numbers. A mismatch is worse than a missing
   * image: scrapers trust the declared size and crop the picture wrongly.
   */
  ogImage: {
    path: "preview.png",
    width: 1200,
    height: 630,
    alt: "Explorador de países con búsqueda, filtro por región y orden por población",
  },
} as const;
