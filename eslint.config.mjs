import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default [
  { ignores: [".astro/**", "dist/**", ".lighthouseci/**", "playwright-report/**", "test-results/**"] },
  { ...js.configs.recommended, files: ["**/*.mjs", "**/*.cjs"] },
  ...tseslint.configs.recommended.map((config) => ({ ...config, files: ["**/*.ts"] })),
  { files: ["playwright.config.ts"], languageOptions: { globals: { process: "readonly" } } },
  { files: ["lighthouserc.cjs"], languageOptions: { globals: { module: "readonly" } } },
];
