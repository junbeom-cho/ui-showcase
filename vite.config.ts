/// <reference types="vitest/config" />
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
    env: { TZ: "UTC" },
    // Vitest blanks CSS by default; the design-style scope test needs the real text.
    css: {
      include: [/src\/design-styles\/styles\/.+\.css/, /src\/index\.css/],
    },
  },
});
