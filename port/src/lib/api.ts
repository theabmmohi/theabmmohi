import { posterUrl } from "@/lib/creds"

export type Gist = { id: string; description: string | null; html_url: string; files: Record<string, { filename: string; raw_url: string }> }

const get = <T>(url: string, parse: (res: Response) => Promise<T>) =>
  fetch(url)
    .then(res => (res.ok ? parse(res) : null))
    .catch(() => null)

export const getText = (url: string) => get(url, res => res.text())
export const readme = getText("https://raw.githubusercontent.com/theabmmohi/theabmmohi/main/readme.md")
  .then(text => text ?? getText("https://cdn.jsdelivr.net/gh/theabmmohi/theabmmohi@main/readme.md"))
  .then(text => text ?? "")
export const gists = fetch("https://api.github.com/users/theabmmohi/gists")
  .then(async res => {
    if (res.ok) return (await res.json()) as Gist[]
    const limited = res.status === 429 || res.headers.get("x-ratelimit-remaining") === "0"
    return limited ? Number(res.headers.get("x-ratelimit-reset")) : null
  })
  .catch(() => null)

export type Message = { name: string; email: string; message: string; website: string }

const failures: Record<string, string> = {
  name: "Check this name.",
  email: "That doesn’t look like an email.",
  message: "Check your message.",
  "Captcha failed": "The human check didn’t pass. Give it another go.",
  403: "This page isn’t allowed to send messages.",
  413: "That’s a long one. Trim it a little and try again.",
  429: "Easy there, too many messages. Try again in a minute.",
  502: "Couldn’t deliver it just now. Try again in a moment."
}

export const postMessage = async (body: Message & { token: string }) => {
  const res = await fetch(posterUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null)
  const data: { success?: boolean; message?: string; error?: { path?: string[] }[] } = (await res?.json().catch(() => null)) ?? {}
  return { ...data, ok: !!res?.ok && !!data.success, status: res?.status ?? 0 }
}

export const sendMessage = async (body: Message & { token: string }) => {
  const { ok, status, message, error } = await postMessage(body)
  if (ok) return message || "Committed to my inbox. Thanks for saying it!"
  if (!status) throw "Couldn’t reach the server. Check your connection and try again."
  throw failures[error?.[0]?.path?.[0] ?? ""] ?? failures[message ?? ""] ?? failures[status] ?? "Something went wrong on my side. Try again."
}
