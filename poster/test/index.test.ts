import { exports } from "cloudflare:workers"
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test"

const valid = { name: "", email: "", message: "a".repeat(30), token: "token", website: "" }
const upstream = vi.fn<typeof fetch>()
let ip = 0

const reply = (captcha: boolean, telegram = 200) => upstream.mockImplementation(async input => (String(input).includes("siteverify") ? Response.json({ success: captcha }) : new Response(null, { status: telegram })))

const send = (body: unknown, headers: Record<string, string> = {}) =>
  exports.default.fetch("https://example.com/", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": `10.0.0.${++ip}`, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body)
  })

beforeEach(() => {
  reply(true)
  vi.stubGlobal("fetch", upstream)
})

afterEach(() => {
  vi.unstubAllGlobals()
  upstream.mockReset()
})

it("answers preflight requests from any origin", async () => {
  const res = await exports.default.fetch("https://example.com/", { method: "OPTIONS", headers: { Origin: "https://any.example" } })
  expect(res.status).toBe(204)
  expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*")
  expect(res.headers.get("Access-Control-Allow-Methods")).toBe("POST, OPTIONS")
})

it("rejects other methods", async () => {
  const res = await exports.default.fetch("https://example.com/")
  expect(res.status).toBe(405)
})

it.each([
  [415, "{}", { "Content-Type": "text/plain" }],
  [413, "a".repeat(25_001), {}],
  [400, "{", {}],
  [400, { ...valid, message: "short" }, {}],
  [400, { ...valid, email: "nope" }, {}],
  [400, { ...valid, extra: 1 }, {}]
])("responds %i to a bad request", async (status, body, headers) => {
  const res = await send(body, headers)
  expect(res.status).toBe(status)
  expect(upstream).not.toHaveBeenCalled()
})

it("delivers an escaped message to Telegram", async () => {
  const res = await send({ ...valid, name: "<ABM>", message: "<b>hello</b> ".repeat(3) })
  expect(res.status).toBe(200)
  expect(upstream).toHaveBeenCalledTimes(2)
  const [url, init] = upstream.mock.calls[1]
  expect(url).toBe("https://api.telegram.org/botbot/sendMessage")
  expect(init?.body).toContain("&lt;ABM&gt;")
  expect(init?.body).toContain("&lt;b&gt;hello")
})

it("silently drops honeypot submissions", async () => {
  const res = await send({ ...valid, website: "spam" })
  expect(res.status).toBe(200)
  expect(upstream).not.toHaveBeenCalled()
})

it("rejects a failed captcha", async () => {
  reply(false)
  const res = await send(valid)
  expect(res.status).toBe(400)
  expect(upstream).toHaveBeenCalledTimes(1)
})

it("reports a Telegram failure", async () => {
  reply(true, 500)
  const res = await send(valid)
  expect(res.status).toBe(502)
})

it("limits repeated requests from one address", async () => {
  const statuses: Array<number> = []
  for (let i = 0; i < 6; i++) statuses.push((await send(valid, { "CF-Connecting-IP": "10.1.1.1" })).status)
  expect(statuses).toEqual([200, 200, 200, 200, 200, 429])
})
