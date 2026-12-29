import { MessageSchema } from "./schema"

const escapeHtml = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const MAX_BODY_CHARS = 25_000
const CORS = { "Access-Control-Allow-Origin": "*" }

const json = (body: unknown, status: number): Response => Response.json(body, { status, headers: CORS })

const verifyTurnstile = async (token: string, secret: string, ip: string | null): Promise<boolean> => {
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      headers: { "Content-Type": "application/json" },
      method: "POST",
      body: JSON.stringify({
        secret: secret,
        response: token,
        ...(ip && { remoteip: ip })
      }),
      signal: AbortSignal.timeout(2500)
    })
    const data = (await res.json()) as { success: boolean }
    return data.success
  } catch {
    return false
  }
}

const sendMessage = async (token: string, chatId: string, text: string): Promise<boolean> => {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: text.slice(0, 4096).trim(),
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true }
      }),
      signal: AbortSignal.timeout(2500)
    })
    if (!res.ok) console.error("telegram send failed, status:", res.status)
    return res.ok
  } catch {
    console.error("telegram send failed: network error or timeout")
    return false
  }
}

export default {
  async fetch(request, env): Promise<Response> {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...CORS, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" } })

    if (request.method !== "POST") return json({ success: false, message: "Method not allowed" }, 405)
    if (!request.headers.get("Content-Type")?.includes("application/json")) return json({ success: false, message: "Expected JSON" }, 415)
    const declared = Number(request.headers.get("Content-Length") ?? 0)
    if (declared > MAX_BODY_CHARS) return json({ success: false, message: "Payload too large" }, 413)
    const raw = await request.text()
    if (raw.length > MAX_BODY_CHARS) return json({ success: false, message: "Payload too large" }, 413)

    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      return json({ success: false, message: "Invalid JSON" }, 400)
    }

    const { error: zError, data } = MessageSchema.safeParse(parsed)
    if (zError) return json({ success: false, message: "Invalid fields", error: zError.issues }, 400)
    const { name, email, message, token, website } = data

    if (!website) {
      const ip = request.headers.get("CF-Connecting-IP")
      const { success } = await env.RATE_LIMITER.limit({ key: ip ?? "unknown" })
      if (!success) return json({ success: false, message: "Too many requests" }, 429)
      if (!(await verifyTurnstile(token, env.turnstileSecret, ip))) return json({ success: false, message: "Captcha failed" }, 400)
      const text = `
<b>Name</b>: ${escapeHtml(name.replace(/[\r\n]+/g, " ")) || "<i>null</i>"}
<b>Email</b>: ${email || "<i>null</i>"}

<blockquote expandable>${escapeHtml(message)}</blockquote>
  `
      if (!(await sendMessage(env.botToken, env.chatId, text))) return json({ success: false, message: "Could not deliver message" }, 502)
    }

    return json({ success: true, message: email ? "Committed. Watch your inbox, I'll write back." : "Committed to my inbox. Thanks for saying it!" }, 200)
  }
} satisfies ExportedHandler<Env>
