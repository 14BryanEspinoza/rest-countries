# Rest Countries — Explorador de países

[![Deploy](https://github.com/14BryanEspinoza/rest-countries/actions/workflows/deploy.yml/badge.svg)](https://github.com/14BryanEspinoza/rest-countries/actions/workflows/deploy.yml)
[![CI](https://github.com/14BryanEspinoza/rest-countries/actions/workflows/ci.yml/badge.svg)](https://github.com/14BryanEspinoza/rest-countries/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> Explorador de los **250 países** del mundo construido con **Astro 7** (SSG) y **Tailwind CSS v4**: listado con búsqueda sin acentos, filtro por región, orden por nombre, población o superficie y una página estática por país, con tema claro/oscuro y despliegue automático en GitHub Pages.

![Preview](public/preview.png)

---

## 🌐 Demo en vivo

**<https://14bryanespinoza.github.io/rest-countries/>**

---

## 🚀 Inicio rápido

```bash
pnpm install       # instalar dependencias
pnpm dev           # desarrollo local → http://localhost:4321/rest-countries/
pnpm preview       # previsualizar el build
```

**Verificación** — los cinco checks deben pasar en `0`:

```bash
pnpm format:check && pnpm lint && pnpm check && pnpm test && pnpm build
```

| Comando             | Resultado esperado                 |
| ------------------- | ---------------------------------- |
| `pnpm format:check` | 0 archivos sin formatear           |
| `pnpm lint`         | 0 errores                          |
| `pnpm check`        | `astro check`: 0 errores, 0 avisos |
| `pnpm test`         | 73 tests con Vitest                |
| `pnpm build`        | 252 páginas generadas              |

| Comando adicional | Uso                                                      |
| ----------------- | -------------------------------------------------------- |
| `pnpm lint:fix`   | `eslint . --fix`                                         |
| `pnpm format`     | `prettier --write .`                                     |
| `pnpm lighthouse` | Lighthouse CI sobre `/` y `/country/deu/`                |
| `pnpm commitlint` | Validar un mensaje de commit contra Conventional Commits |

> **Node ≥ 22.22.3** (declarado en `engines` y en `.nvmrc`), **pnpm 11.21.0** (`packageManager`).

---

## 🎯 Alcance

Esto es un explorador de datos, no un producto. Lo siguiente es **intencional**, no un pendiente:

| Punto                | Estado real                                                                                                                                                          |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Datos**            | `src/data/countries.json` con los 250 países, validado con **Zod** en build: si un campo falta o cambia de tipo, el build falla en vez de publicar una tarjeta rota. |
| **Origen**           | Es una copia del dataset de REST Countries, no una integración en vivo. Los defectos del origen se documentan abajo, no se maquillan.                                |
| **Banderas**         | Se sirven desde `flagcdn.com`. Alojar 250 SVG no aporta nada al alcance y multiplicaría el repositorio.                                                              |
| **Estado**           | Sin backend ni base de datos: los filtros viven en la URL y el tema en `localStorage`.                                                                               |
| **Tests**            | Vitest sobre la lógica pura de `src/lib/` y `src/metadata/`. Sin E2E, sin Playwright y sin entorno DOM: el DOM se verifica en el navegador, no en CI.                |
| **Fuera de alcance** | PWA y service worker, librería de estado, i18n con framework, paginación y API en build. Se evaluaron y se descartaron por no aportar al problema.                   |
| **Idioma**           | Contenido en español neutro (`lang="es"`); los nombres nativos conservan su idioma real con `lang` y `dir`.                                                          |

---

## 🗺️ Rutas

| Ruta               | Página        | Contenido                                                                                           |
| ------------------ | ------------- | --------------------------------------------------------------------------------------------------- |
| `/`                | Listado       | 250 tarjetas con búsqueda, filtro por región y orden; estado en `?q=&region=&sort=`                 |
| `/country/[code]/` | Detalle       | 250 páginas estáticas (código `cca3` en minúsculas) con bandera, datos, moneda, idiomas y fronteras |
| `/404`             | No encontrada | Página de error con `noindex`, excluida del sitemap                                                 |

---

## ✨ Características

- **Astro 7 (SSG)** — 252 páginas estáticas, sin adapter y sin islas: el JS en cliente es un solo bundle de 1.1 KB gzip.
- **Dataset validado en build** — `src/data/countries.json` pasa por un schema de **Zod**; las regiones se normalizan a 6 (`Africa`, `Americas`, `Asia`, `Europe`, `Oceania`, `Antarctic`) y los nombres se muestran desde `translations.es` con fallback al inglés.
- **Búsqueda sin acentos** — se normaliza el texto (minúsculas y sin diacríticos) y se indexa nombre, traducción, nombre nativo, código y capital: `espana` encuentra España y `brasil` encuentra Brasil.
- **Filtro y orden** — filtro por región y orden por nombre (`Intl.Collator("es")`, con `Á` junto a `A` y `Ñ` después de `N`), población o superficie, en ambos sentidos; las superficies desconocidas quedan siempre al final.
- **Estado compartible en la URL** — `?q=esp&region=Europe&sort=population-desc` restaura búsqueda, filtro y orden al cargar, con `replaceState` para no llenar el historial. Los parámetros inválidos caen al valor por defecto sin romper la página.
- **Tema claro/oscuro sin parpadeo** — script inline antes del paint + `localStorage` + `prefers-color-scheme`; el `<meta name="theme-color">` se sincroniza con el tema activo, también cuando se cambia a mano.
- **Tailwind CSS v4 (CSS-first)** — tokens en `@theme inline`, con la paleta del reto como variables CSS (`--page`, `--card`, `--ink`, `--muted`, `--line`, `--shadow-card`).
- **Nunito Sans variable auto-hospedada** — 5 subsets (latin, latin-ext, cyrillic, cyrillic-ext, vietnamese), 48.5 KB para el subset latin y cero peticiones a Google Fonts.
- **SEO por página** — `canonical`, Open Graph y Twitter Card generados desde la ruta actual, `og:type=article` en el detalle, `@astrojs/sitemap` (251 URLs) y `robots.txt`.
- **Calidad de código** — TypeScript strict (0 `any`), ESLint 10 + Prettier, Husky + lint-staged, **commitlint** con Conventional Commits y CI con budget de Lighthouse.

---

## ♿ Accesibilidad

- **Skip link real** — mueve el foco a `<main id="contenido" tabindex="-1">`, verificado en el navegador: el foco aterriza en el `main` y no en el enlace.
- **Nombre accesible sin duplicados** — la bandera de cada tarjeta es decorativa (`alt=""`) porque el `<h2>` ya nombra el enlace: el lector anuncia "Afganistán, Población…" y no "Bandera de Afganistán, Afganistán…".
- **Idioma de los nombres nativos** (WCAG 3.1.2) — el `<dd>` del nombre nativo lleva su `lang` real y `dir="rtl"` cuando corresponde, resuelto por **coincidencia de script** entre el nombre y los idiomas del propio país: 50 de los 51 nombres no latinos quedan etiquetados sin mantener ninguna tabla de idiomas.
- **Anuncios sin ruido** — la región `aria-live` del contador espera 300 ms antes de hablar, mientras el filtrado sigue siendo inmediato: escribir "espana" produce un solo anuncio, no seis.
- **Controles de 44 px** — el toggle de tema y el logo alcanzan el área táctil mínima, y el logo marca `aria-current="page"` en la portada.
- **Contraste medido sobre los tokens reales**:

| Elemento         | Claro                                    | Oscuro                                   |
| ---------------- | ---------------------------------------- | ---------------------------------------- |
| Texto principal  | `#111517` sobre `#fafafa` → 17.6:1 (AAA) | `#ffffff` sobre `#202c37` → 14.2:1 (AAA) |
| Texto secundario | `#6b7280` sobre `#fafafa` → 4.63:1 (AA)  | `#9aa5b1` sobre `#202c37` → 8.0:1 (AAA)  |

- **Auditoría automatizada** — axe-core 4.10.3 sobre 7 páginas × 2 temas con `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` y `best-practice`: **0 violaciones**; re-verificado con axe-core 4.14 en home y detalle tras la fase 8. El arnés se probó inyectando un defecto conocido (`image-alt`) para confirmar que la herramienta efectivamente corre: una corrida limpia no prueba nada si el escáner nunca ejecutó.
- **Sin scroll horizontal a 320 px** y `prefers-reduced-motion` desactiva transiciones y `scroll-behavior`.

---

## ⚡ Performance

| Optimización               | Implementación                                                                                                   |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Peso de primera visita** | HTML 22.7 KB + CSS 4.9 KB + JS 1.1 KB gzip ≈ **29 KB**, más 48.5 KB de la fuente latin (≈ 77 KB en total)        |
| **JS mínimo**              | Un bundle de 1.1 KB gzip; la lógica de decisión vive en `src/lib/` y no llega al navegador                       |
| **LCP con prioridad**      | La primera tarjeta carga con `fetchpriority="high"` y `loading="eager"`; el resto va `lazy` + `decoding="async"` |
| **`content-visibility`**   | Las 250 tarjetas se omiten del layout hasta acercarse al viewport: **TBT 500 → 40 ms** y main thread 2.2 → 1.0 s |
| **Sin reflow**             | CLS **0** en el listado y 0.012 en el detalle; todas las imágenes declaran `width` y `height`                    |
| **Budget en CI**           | Lighthouse CI falla si accesibilidad o SEO bajan de 1, best practices de 0.95, CLS de 0.05 o el JS de 16 KB      |

---

## 📁 Estructura del proyecto

```text
src/
├── assets/fonts/        # Nunito Sans variable (5 subsets) + OFL.txt
├── components/          # CountryCard, Header, Footer, ThemeToggle
├── data/                # countries.json (250 países)
├── layouts/             # BaseLayout.astro (shell HTML, metadata y tema)
├── lib/                 # Lógica pura y testeada: schema, countries, explorer, format, language, paths, text
├── metadata/            # site.ts (título, descripción, OG) y el test que verifica la imagen
├── pages/               # index.astro, country/[code].astro, 404.astro
├── scripts/             # theme.ts y explorer.ts: DOM y nada más
├── sections/            # CountryExplorer.astro
└── styles/              # global.css (tokens, tema y focus visible)
public/
├── favicon.png
├── preview.png          # 1200×630: imagen del README y Open Graph
└── robots.txt
scripts/
└── lighthouse.mjs       # documento raíz que audita Lighthouse CI
.github/workflows/
├── ci.yml               # validate + lighthouse
└── deploy.yml           # build + deploy a GitHub Pages
```

Aliases de `tsconfig.json`: `@assets`, `@components`, `@data`, `@layouts`, `@lib`, `@metadata`, `@scripts`, `@sections`, `@styles`.

---

## 📦 Datos y metadata

| Archivo                   | Contenido                                                                                                                         |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `src/data/countries.json` | Los 250 países del dataset original: nombre, traducciones, capital, región, subregión, moneda, idiomas, fronteras, área y bandera |
| `src/lib/schema.ts`       | Schema de Zod, tipos derivados y etiquetas en español de regiones y subregiones                                                   |
| `src/lib/countries.ts`    | Dataset ya validado, `buildSearchText()` y `filterCountries()`                                                                    |
| `src/lib/explorer.ts`     | `SORT_OPTIONS`, `matchesFilter`, `compareCountries` y `countLabel`: las decisiones, sin DOM                                       |
| `src/lib/format.ts`       | Población, moneda e idiomas con `Intl` (`DisplayNames`, `NumberFormat`)                                                           |
| `src/lib/language.ts`     | Idioma y dirección del nombre nativo por coincidencia de script                                                                   |
| `src/metadata/site.ts`    | Título, descripción, locale y la imagen social con sus dimensiones reales                                                         |

**Defectos conocidos del dataset original** (documentados, no introducidos aquí): Zimbabue lista `ZMW`; los códigos `IMP[G]`, `JEP[G]` y `TVD[G]` están mal formados; `CKD`, `FOK`, `GGP`, `KID` y `PND` no tienen traducción en `Intl`; las capitales vienen en inglés; Sáhara Occidental lista solo español, así que su nombre nativo en árabe queda sin etiqueta de idioma.

---

## 🔧 Stack

| Herramienta         | Versión | Uso                                        |
| ------------------- | ------- | ------------------------------------------ |
| Astro               | 7.4.14  | SSG, optimización de assets                |
| Tailwind CSS        | 4.3.5   | Utility-first + design tokens vía `@theme` |
| TypeScript          | 5.7.3   | Tipado estricto (`astro check`)            |
| Zod                 | 4.6.7   | Validación del dataset en build            |
| Vitest              | 5.1.2   | Tests de la lógica pura                    |
| ESLint              | 10.16.0 | Linting (plugin-astro, plugin-tailwindcss) |
| Prettier            | 3.10.2  | Formato (plugin-astro, plugin-tailwindcss) |
| @astrojs/check      | 0.9.12  | Diagnósticos de tipos Astro                |
| @astrojs/sitemap    | 3.7.7   | `sitemap-index.xml`                        |
| astro-icon          | 1.2.0   | Iconos SVG con tree-shaking (Lucide)       |
| Sharp               | 0.35.6  | Transformación de imágenes en build        |
| Husky / lint-staged | 9 / 17  | Git hooks                                  |
| commitlint          | 19.8.1  | Conventional Commits en cada commit        |
| Lighthouse CI       | 0.17.0  | Budget de accesibilidad, SEO y peso        |

---

## 🔁 CI/CD

**`ci.yml`** — en cada push a `main`/`develop` y en cada pull request:

1. `pnpm install --frozen-lockfile`
2. `pnpm check`
3. `pnpm lint`
4. `pnpm format:check`
5. `pnpm commitlint --from <base> --to <head>` (solo en pull requests: `git merge` no ejecuta el hook local)
6. `pnpm test`
7. `pnpm build`
8. `pnpm lighthouse` en un job aparte, que publica los reportes como artefacto

El hook de `pre-commit` rechaza commits directos a `main` y `develop`, y `commit-msg` valida el mensaje con commitlint.

**`deploy.yml`** — en push a `main` (o manual vía `workflow_dispatch`):

1. `withastro/action` → instala y buildea
2. `actions/deploy-pages` → publica `dist/` en el entorno `github-pages`

`site` y `base` viven en `astro.config.mjs`:

```js
site: "https://14bryanespinoza.github.io",
base: "/rest-countries/",
```

---

## 📝 Licencia

[MIT](LICENSE) — libre para uso personal y educativo.
