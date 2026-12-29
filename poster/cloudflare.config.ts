import { bindings, defineConfig } from "cf/config"
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" }

export default defineConfig({
  worker: {
    name: "poster",
    compatibilityDate: "2026-12-01",
    previewUrls: false,
    workersDev: true,
    entrypoint,
    env: {
      turnstileSecret: bindings.secret(),
      botToken: bindings.secret(),
      chatId: bindings.secret(),
      limiter: bindings.rateLimit({
        namespace: "2802",
        simple: {
          limit: 5,
          period: 60
        }
      })
    }
  }
})
