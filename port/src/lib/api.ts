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

export const sendMessage = (body: Message & { token: string }) =>
  fetch(posterUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then(res => res.json() as Promise<{ success: boolean; message: string }>)
    .catch(() => ({ success: false, message: "Couldn't reach my inbox, try again" }))
