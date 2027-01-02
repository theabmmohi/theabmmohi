import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile"
import { useEffect, useRef, useState, type ComponentProps, type FormEvent } from "react"
import { postMessage } from "@/lib/api"
import { turnstileSiteKey } from "@/lib/creds"
import { useTheme } from "next-themes"

const labels = { idle: "Send it", loading: "Sending", success: "Committed", error: "Not sent" }
const say = {
  idle: "Want to say something?",
  checking: "Quietly checking you’re human…",
  ready: "All clear. Say what you like.",
  tick: "One quick tick of the box and you’re in.",
  sending: "Committing your message…",
  timedOut: "That check timed out. Checking again…",
  hiccup: "Small hiccup. Trying the check again…",
  broken: "The human check isn’t working right now. Reload the page and try again.",
  fix: "A few things need a look."
}
const codes: Record<number, string> = { 0: "Couldn’t reach the server. Check your connection and try again.", 403: "This page isn’t allowed to send messages.", 413: "That’s a long one. Trim it a little and try again.", 429: "Easy there, too many messages. Try again in a minute.", 502: "Couldn’t deliver it just now. Try again in a moment." }
const fields: Record<string, string> = { name: "Check this name.", email: "That doesn’t look like an email.", message: "Check your message." }
const email = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/
const long = (max: number) => `Keep it under ${max.toLocaleString("en-US")} characters.`

const validate = (data: Record<string, string>) => {
  const errors: Record<string, string> = {}
  if (data.name.length > 80) errors.name = long(80)
  if (data.email.length > 120) errors.email = long(120)
  else if (data.email && !email.test(data.email)) errors.email = "That doesn’t look like an email. Leave it empty to stay anonymous."
  if (!data.message) errors.message = "Say something first, I’m listening."
  else if (data.message.length < 25) errors.message = `A little more, please. ${25 - data.message.length} more characters to go.`
  else if (data.message.length > 2500) errors.message = long(2500)
  return errors
}

export function Message() {
  const [view, setView] = useState({ ready: false, state: "idle" as keyof typeof labels, status: [say.idle, "idle"], errors: {} as Record<string, string> })
  const flags = useRef({ ready: false, busy: false, held: false, focused: false, retries: 0, token: "", hold: 0, settle: 0 })
  const turnstile = useRef<TurnstileInstance>(null)
  const button = useRef<HTMLButtonElement>(null)
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    const m = flags.current
    return () => {
      clearTimeout(m.hold)
      clearTimeout(m.settle)
    }
  }, [])

  const set = (patch: Partial<typeof view>) => setView(current => ({ ...current, ...patch }))
  const arm = (token: string) => {
    Object.assign(flags.current, { token, ready: !!token })
    set({ ready: !!token })
  }
  const show = (text: string, kind: string) => set({ status: [text, kind] })
  const rest = () => (flags.current.ready ? show(say.ready, "ready") : flags.current.focused ? show(say.checking, "wait") : show(say.idle, "idle"))
  const release = () => {
    clearTimeout(flags.current.hold)
    flags.current.held = false
    rest()
  }
  const hold = (text: string, kind: string, ms = 5000) => {
    clearTimeout(flags.current.hold)
    flags.current.held = true
    if (ms) flags.current.hold = window.setTimeout(release, ms)
    show(text, kind)
  }
  const rearm = () => {
    arm("")
    turnstile.current?.reset()
    turnstile.current?.execute()
  }
  const shake = () => !matchMedia("(prefers-reduced-motion: reduce)").matches && button.current?.animate({ translate: ["0", "-8px", "8px", "-5px", "5px", "0"] }, 360)
  const settle = (state: "success" | "error") => {
    clearTimeout(flags.current.settle)
    flags.current.settle = window.setTimeout(() => set({ state: "idle" }), 2600)
    set({ state })
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (flags.current.busy || !flags.current.ready) return
    release()
    const form = event.currentTarget
    const data = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, String(value).trim()]))
    const errors = validate(data)
    set({ errors })
    const [first] = Object.keys(errors)
    if (first) {
      hold(say.fix, "err")
      shake()
      form.querySelector<HTMLElement>(`[name=${first}]`)?.focus()
      return
    }
    flags.current.busy = true
    set({ state: "loading" })
    show(say.sending, "wait")
    const reply = await postMessage({ name: data.name, email: data.email, message: data.message, website: data.website, token: flags.current.token })
    if (reply.ok) {
      form.reset()
      hold(reply.message || "Committed to my inbox. Thanks for saying it!", "ok")
      settle("success")
    } else {
      const issues = Object.fromEntries((Array.isArray(reply.error) ? reply.error : []).flatMap(({ path }) => (path && fields[path[0]] ? [[path[0], fields[path[0]]]] : [])))
      set({ errors: issues })
      hold(Object.keys(issues).length ? say.fix : reply.message === "Captcha failed" ? "The human check didn’t pass. Give it another go." : (codes[reply.status] ?? "Something went wrong on my side. Try again."), "err")
      shake()
      settle("error")
    }
    flags.current.busy = false
    rearm()
  }

  const field = (name: string) => ({ name, autoComplete: "off", "aria-invalid": !!view.errors[name], "aria-describedby": `err-${name}` }) satisfies ComponentProps<"input">
  const error = (name: string) => (
    <small className="error" id={`err-${name}`} aria-live="polite">
      {view.errors[name]}
    </small>
  )

  return (
    <section id="message" className="flex flex-col gap-5">
      <h2 className="font-heading text-3xl font-bold">Say it anonymously</h2>
      <form
        className="nb-form"
        noValidate
        onSubmit={submit}
        onInput={e => {
          const { name } = e.target as HTMLInputElement
          if (view.errors[name]) set({ errors: { ...view.errors, [name]: "" } })
        }}
        onFocus={() => {
          if (flags.current.focused) return
          flags.current.focused = true
          if (!flags.current.held) rest()
          turnstile.current?.execute()
        }}
      >
        <h3>No name. No email. No problem.</h3>
        <p className="note">You can send a message without a name or email. If you expect a reply, add your email.</p>
        <label>
          <b>
            Name<span>optional</span>
          </b>
          <input type="text" maxLength={80} placeholder="Anyone" {...field("name")} />
          {error("name")}
        </label>
        <label>
          <b>
            Email<span>only if you want a reply</span>
          </b>
          <input type="email" maxLength={120} inputMode="email" placeholder="you@example.com" {...field("email")} />
          {error("email")}
        </label>
        <label>
          <b>Message</b>
          <textarea rows={5} maxLength={2500} required placeholder="Say what is on your mind" {...field("message")} />
          {error("message")}
        </label>
        <input className="trap" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div className="flex flex-col">
          <Turnstile
            ref={turnstile}
            siteKey={turnstileSiteKey}
            options={{ size: "flexible", appearance: "interaction-only", execution: "execute", theme: resolvedTheme === "dark" ? "dark" : "light" }}
            onWidgetLoad={() => {
              arm("")
              if (flags.current.focused) turnstile.current?.execute()
            }}
            onSuccess={token => {
              arm(token)
              flags.current.retries = 0
              if (!flags.current.held) rest()
            }}
            onBeforeInteractive={() => {
              if (!flags.current.held) show(say.tick, "wait")
            }}
            onAfterInteractive={() => {
              if (!flags.current.held) rest()
            }}
            onError={code => {
              arm("")
              if (/^(110600|110620|200500|300\d{3}|600\d{3})$/.test(code) && flags.current.retries++ < 3) {
                if (!flags.current.held) show(say.hiccup, "wait")
                rearm()
              } else hold(say.broken, "err", 0)
            }}
            onExpire={() => {
              arm("")
              if (!flags.current.held) show(say.timedOut, "wait")
              rearm()
            }}
          />
          <div className="row">
            <button ref={button} type="submit" className="send" data-state={view.state} disabled={!view.ready || view.state !== "idle"}>
              <span className="fill" aria-hidden="true" />
              <span className="burst" aria-hidden="true" />
              <span key={view.state} className="label">
                {labels[view.state]}
              </span>
              <svg viewBox="0 -960 960 960" aria-hidden="true">
                <path d="m256-240-56-56 384-384H240v-80h480v480h-80v-344L256-240Z" />
              </svg>
            </button>
            <p className={`status ${view.status[1]}`} role="status" aria-live="polite">
              {view.status[0]}
            </p>
          </div>
        </div>
      </form>
    </section>
  )
}
