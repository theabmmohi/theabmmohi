import { getAllowedOrigin, json } from "./utils"
import { MessageSchema } from "./schema"

export default {
  async fetch(request, env): Promise<Response> {
    const origin = getAllowedOrigin(request, env)
    if (request.method === "OPTIONS") {
      if (!origin) return new Response(null, { status: 403 })
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Max-Age": "86400",
          Vary: "Origin"
        }
      })
    }

    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, origin)
    if (!origin) return json({ error: "Forbidden" }, 403, null)
    if (!request.headers.get("Content-Type")?.includes("application/json")) return json({ error: "Expected JSON" }, 415, origin)
  }
} satisfies ExportedHandler<Env>
