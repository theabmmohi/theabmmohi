import { getAllowedOrigin, json } from "./utils"
import { MessageSchema } from "./schema"
import { success } from "zod"

const MAX_BODY_CHARS = 7_500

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

    if (request.method !== "POST") return json({ success: false, message: "Method not allowed" }, 405, origin)
    if (!origin) return json({ success: false, message: "Forbidden" }, 403, null)
    if (!request.headers.get("Content-Type")?.includes("application/json")) return json({ success: false, message: "Expected JSON" }, 415, origin)

    const declared = Number(request.headers.get("Content-Length") ?? 0)
    if (declared > MAX_BODY_CHARS) return json({ success: false, message: "Payload too large" }, 413, origin)

    const raw = await request.text()
    if (raw.length > MAX_BODY_CHARS) return json({ success: false, message: "Payload too large" }, 413, origin)

    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      return json({ success: false, message: "Invalid JSON" }, 400, origin)
    }

    const { error: zError, data } = MessageSchema.safeParse(parsed)
    if (zError) return json({ success: false, message: "Invalid fields", error: zError.issues }, 400, origin)
    const { name, email, message, token, website } = data
    if (website) return json({ success: false, message: "ok" }, 200, origin)

    return json({ success: false, message: "sent" }, 200, origin)
  }
} satisfies ExportedHandler<Env>
