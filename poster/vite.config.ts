import workersLint from "@cloudflare/oxlint-config/vite-plus"
import { cloudflare } from "@cloudflare/vite-plugin"
import { defineConfig } from "vite-plus"

export default defineConfig({
  plugins: [cloudflare()],
  fmt: {
    trailingComma: "none",
    arrowParens: "avoid",
    printWidth: 320,
    semi: false
  },
  lint: {
    extends: [workersLint],
    env: workersLint.env,
    ignorePatterns: workersLint.ignorePatterns,
    options: { typeAware: true, typeCheck: true },
    rules: { curly: "off" },
    overrides: [
      {
        files: ["cloudflare.config.ts"],
        rules: { "import/no-namespace": "off" }
      },
      {
        files: ["src/**"],
        rules: {
          "no-console": ["error", { allow: ["log", "warn", "error"] }]
        }
      }
    ]
  }
})
