// @ts-check
import { defineConfig, sharpImageService } from "astro/config";
import icon from "astro-icon";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  site: "https://14bryanespinoza.github.io",
  base: "/rest-countries/",

  vite: {
    plugins: [tailwindcss()],
  },

  prefetch: true,

  integrations: [icon(), sitemap({ filter: (page) => !page.includes("/404") })],

  build: { assets: "assets" },

  image: {
    service: sharpImageService({
      avif: { effort: 4, chromaSubsampling: "4:2:0" },
      webp: { effort: 5 },
      jpeg: { mozjpeg: true },
      png: { compressionLevel: 9 },
    }),
  },
});
