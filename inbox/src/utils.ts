export const getAllowedOrigin = (request: Request, env: Env): string | null => {
  const origin = request.headers.get("Origin")
  if (!origin) return null
  const allowed = env.allowedOrigin.split(",").map(o => o.trim())
  return allowed.includes(origin) ? origin : null
}

export const json = (body: unknown, status: number, origin: string | null): Response => {
  const headers = new Headers({ "Content-Type": "application/json" })
  if (origin) {
    headers.set("Access-Control-Allow-Origin", origin)
    headers.set("Vary", "Origin")
  }
  return new Response(JSON.stringify(body), { status, headers })
}

export const verifyTurnstile = async (token: string, secret: string, hosts: string[], ip: string | null): Promise<boolean> => {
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
    const data = (await res.json()) as { success: boolean; hostname?: string }
    return data.success && !!data.hostname && hosts.includes(data.hostname)
  } catch {
    return false
  }
}

export const sendMessage = async (token: string, chatId: string, text: string): Promise<boolean> => {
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
