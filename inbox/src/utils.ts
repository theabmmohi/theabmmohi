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
