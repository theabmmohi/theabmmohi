import { getAllowedOrigin, json, verifyTurnstile, sendMessage } from "./utils"
import { MessageSchema } from "./schema"

export const escapeHtml = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const MAX_BODY_CHARS = 25_000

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

    if (!website) {
      const hosts = origin.split(",").map(h => new URL(h.trim()).hostname)
      const ip = request.headers.get("CF-Connecting-IP")
      const { success } = await env.RATE_LIMITER.limit({ key: ip ?? "unknown" })
      if (!success) return json({ success: false, message: "Too many requests" }, 429, origin)
      if (!(await verifyTurnstile(token, env.turnstileSecret, hosts, ip))) return json({ success: false, message: "Captcha failed" }, 400, origin)
      const text = `
<b>Name</b>: ${escapeHtml(name.replace(/[\r\n]+/g, " ")) || "<i>null</i>"}
<b>Email</b>: ${email || "<i>null</i>"}

<blockquote expandable>${escapeHtml(message)}</blockquote>
  `
      if (!(await sendMessage(env.botToken, env.chatId, text))) return json({ success: false, message: "Could not deliver message" }, 502, origin)
    }

    return json({ success: true, message: email ? "Committed. Watch your inbox, I'll write back." : "Committed to my inbox. Thanks for saying it!" }, 200, origin)
  }
} satisfies ExportedHandler<Env>
