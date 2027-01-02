import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile"
import { useForm, type FieldErrors } from "react-hook-form"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/ui/spinner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { sendMessage, type Message } from "@/lib/api"
import { SendIcon } from "lucide-react"
import { useIsMobile } from "@/hooks/use-mobile"
import { turnstileSiteKey } from "@/lib/creds"
import { useTheme } from "next-themes"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Drawer } from "vaul"

const broken = "The human check isn’t working right now. Reload the page and try again."

export function Poster() {
  const isMobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [token, setToken] = useState("")
  const [interactive, setInteractive] = useState(false)
  const [result, setResult] = useState("")
  const turnstile = useRef<TurnstileInstance>(null)
  const check = useRef<PromiseWithResolvers<void>>(null)
  const { resolvedTheme } = useTheme()
  const {
    register,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors, isSubmitting }
  } = useForm<Message>({ reValidateMode: "onSubmit", defaultValues: { name: "", email: "", message: "", website: "" } })

  useEffect(() => {
    if (!open || token) return
    check.current = Promise.withResolvers<void>()
    toast.promise(check.current.promise, { id: "check", loading: "Quietly checking you’re human…", success: "All clear. Say what you like.", error: broken })
  }, [open, token])

  const send = async (values: Message) => {
    const sending = sendMessage({ ...values, token })
    toast.promise(sending, { loading: "Committing your message…", success: message => message, error: (message: string) => message })
    const sent = await sending.then(
      () => true,
      () => false
    )
    if (sent) reset()
    setResult(sent ? "Committed" : "Not sent")
    setTimeout(() => setResult(""), 2600)
    setToken("")
    setInteractive(false)
    turnstile.current?.reset()
  }

  const invalid = (fields: FieldErrors<Message>) => {
    const [first, ...rest] = Object.keys(fields) as (keyof Message)[]
    clearErrors(rest)
    toast.error(fields[first]?.message)
  }

  return (
    <Drawer.Root
      direction={isMobile ? "bottom" : "right"}
      repositionInputs={false}
      onOpenChange={value => {
        setOpen(value)
        if (value) setMounted(true)
      }}
    >
      <Button variant="outline" className="fixed right-5 bottom-5 z-50 h-10 bg-background/25 font-bold text-cyan-500 backdrop-blur-xs hover:text-cyan-500 aria-expanded:text-cyan-500 dark:bg-background/25" render={<Drawer.Trigger />}>
        Say it anonymously!
      </Button>
      <Drawer.Portal forceMount={mounted || undefined}>
        <Drawer.Overlay forceMount={open as true} className="fixed inset-0 z-50 bg-background/25 backdrop-blur-[2px]" />
        <Drawer.Content
          inert={!open}
          onPointerDownOutside={e => (e.target as Element).closest("[data-sonner-toaster], [aria-haspopup=dialog]") && e.preventDefault()}
          className="data-[state=closed]:pointer-events-none data-[state=closed]:[animation-fill-mode:forwards] fixed z-100 bottom-0 left-0 right-0 m-auto flex h-fit max-h-[90%] w-full max-w-sm flex-col gap-1 rounded-t-4xl bg-secondary p-2.5 sm:inset-y-0 sm:left-auto sm:right-0 sm:m-0 sm:h-full sm:max-h-none sm:rounded-l-4xl sm:rounded-tr-none"
        >
          {isMobile && <Drawer.Handle />}
          <div className="flex flex-col gap-5 overflow-y-auto p-2.5">
            <div className="flex flex-col gap-1">
              <Drawer.Title className="font-heading text-2xl font-bold tracking-tight">Say it anonymously!</Drawer.Title>
              <Drawer.Description className="text-sm text-muted-foreground">No name. No email. No problem. You can send a message without a name or email. If you expect a reply, add your email.</Drawer.Description>
            </div>
            <form noValidate onSubmit={e => handleSubmit(send, invalid)(e)} data-vaul-no-drag>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="name">
                    Name <span className="font-normal text-muted-foreground">optional</span>
                  </FieldLabel>
                  <Input id="name" placeholder="Anyone" maxLength={80} autoComplete="off" {...register("name")} />
                </Field>
                <Field data-invalid={!!errors.email}>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input id="email" type="email" placeholder="you@example.com" maxLength={120} autoComplete="off" aria-invalid={!!errors.email} {...register("email", { onChange: () => clearErrors("email"), pattern: { value: /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/, message: "That doesn’t look like an email. Leave it empty to stay anonymous." } })} />
                  <FieldDescription>Only if you want a reply</FieldDescription>
                </Field>
                <Field data-invalid={!!errors.message}>
                  <FieldLabel htmlFor="message">Message</FieldLabel>
                  <Textarea id="message" rows={5} className="max-h-50" placeholder="Say what is on your mind" maxLength={2500} aria-invalid={!!errors.message} {...register("message", { onChange: () => clearErrors("message"), validate: v => (!v.trim() ? "Say something first, I’m listening." : v.trim().length >= 25 || `A little more, please. ${25 - v.trim().length} more characters to go.`) })} />
                </Field>
                <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" {...register("website")} />
                <div className="flex flex-col">
                  <Turnstile
                    ref={turnstile}
                    className={interactive ? "pb-5" : undefined}
                    siteKey={turnstileSiteKey}
                    options={{ size: "flexible", appearance: "interaction-only", theme: resolvedTheme === "dark" ? "dark" : "light" }}
                    onSuccess={value => {
                      setToken(value)
                      check.current?.resolve()
                    }}
                    onExpire={() => setToken("")}
                    onBeforeInteractive={() => {
                      setInteractive(true)
                      if (open) toast.info("One quick tick of the box and you’re in.")
                    }}
                    onTimeout={() => void (open && toast.info("That check timed out. Checking again…"))}
                    onError={code => {
                      if (!/^(110600|110620|200500|300\d{3}|600\d{3})$/.test(code)) check.current?.reject()
                      else if (open) toast.info("Small hiccup. Trying the check again…")
                    }}
                  />
                  <Button type="submit" size="lg" disabled={!token || isSubmitting || !!result}>
                    {isSubmitting ? <Spinner /> : <SendIcon />}
                    {isSubmitting ? "Sending" : result || "Send it"}
                  </Button>
                </div>
              </FieldGroup>
            </form>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
