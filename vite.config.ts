/// <reference types="vitest/config" />

import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig, type UserConfig } from "vite";

const config: UserConfig & { fmt: { ignorePatterns: string[] } } = {
  plugins: [react()],
  fmt: {
    ignorePatterns: [
      "docs/codemap/codemap.html",
      "docs/codemap/codemap.json",
      "docs/codemap/codemap.md",
      "docs/codemap/codemap.lock",
    ],
  },
  server: {
    port: 33777,
    host: true,
    strictPort: true,
  },
  preview: {
    port: 33778,
    strictPort: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "."),
    },
  },
  build: {
    target: "baseline-widely-available",
    sourcemap: false,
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
};

export default defineConfig(config);
