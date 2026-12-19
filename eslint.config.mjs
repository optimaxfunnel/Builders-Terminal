import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      // One-off document helpers (CommonJS), not app code
      "scripts/*.cjs",
      ".pgdata/**",
      // GoHighLevel export: plain HTML templates and generated output, not Next.js code
      "ghl/**",
      "ghl-export/**",
    ],
  },
];

export default eslintConfig;
