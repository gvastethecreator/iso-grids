/// <reference types="vitest/config" />

import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "."),
    },
  },
  build: {
    target: "baseline-widely-available",
    sourcemap: true,
    rolldownOptions: {
      treeshake: true,
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      reportsDirectory: "coverage",
      include: ["hooks/**/*.ts", "utils/**/*.ts"],
      exclude: ["tests/**", "node_modules/**"],
    },
  },
});
