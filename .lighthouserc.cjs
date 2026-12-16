/**
 * Lighthouse CI budget.
 *
 * `scripts/lighthouse.mjs` prepares `.lighthouse/site`, a document root where
 * `rest-countries` is a symlink to `dist/`, so the audited URLs keep the
 * production base path and the hashed assets still resolve.
 *
 * Failures are split by what this repo controls:
 *   - accessibility, SEO and best practices are hard failures;
 *   - performance is a warning, because the LCP element is a flag served by
 *     flagcdn and a slow CDN would turn an unrelated change red;
 *   - the script weight budget is a hard number we do control.
 */
module.exports = {
  ci: {
    collect: {
      startServerCommand:
        "python3 -u -m http.server 4173 --directory .lighthouse/site",
      startServerReadyPattern: "Serving HTTP",
      url: [
        "http://localhost:4173/rest-countries/",
        "http://localhost:4173/rest-countries/country/deu/",
      ],
      numberOfRuns: 1,
      settings: {
        chromeFlags: "--no-sandbox",
      },
    },
    assert: {
      assertions: {
        "categories:accessibility": ["error", { minScore: 1 }],
        "categories:seo": ["error", { minScore: 1 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
        // The audit server does not compress, so this is a floor rather than
        // the production score, and the remaining weight is the flag CDN.
        "categories:performance": ["warn", { minScore: 0.85 }],
        "resource-summary:script:size": ["error", { maxNumericValue: 16384 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: ".lighthouse/reports",
    },
  },
};
