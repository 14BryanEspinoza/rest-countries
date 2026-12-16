import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

const src = (path: string) =>
  fileURLToPath(new URL(`./src/${path}`, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@assets": src("assets"),
      "@components": src("components"),
      "@data": src("data"),
      "@layouts": src("layouts"),
      "@lib": src("lib"),
      "@metadata": src("metadata"),
      "@scripts": src("scripts"),
      "@sections": src("sections"),
      "@styles": src("styles"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
