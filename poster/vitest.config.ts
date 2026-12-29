import { cloudflareTest } from "@cloudflare/vitest-plugin"
import { defineConfig } from "vite-plus"

export default defineConfig({
  plugins: [
    cloudflareTest({
      config: true,
      miniflare: {
        bindings: {
          botToken: "bot",
          turnstileSecret: "secret",
          chatId: "chat"
        }
      }
    })
  ]
})
