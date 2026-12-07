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
    // Coverage instrumentation with one worker per CPU slows full-page renders past the 5s default.
    testTimeout: 15_000,
    coverage: {
      provider: "v8",
      include: ["src/**"],
      exclude: ["src/components/ui/**"],
      reporter: ["text", "html"],
      thresholds: { lines: 80 },
    },
    // Vitest blanks CSS by default; the design-style scope test needs the real text.
    css: {
      include: [/src\/design-styles\/styles\/.+\.css/, /src\/index\.css/],
    },
  },
});
