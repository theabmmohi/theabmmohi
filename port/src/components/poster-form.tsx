import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/ui/spinner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { sendMessage, type Message } from "@/lib/api"
import { turnstileSiteKey } from "@/lib/creds"
import { type FieldErrors, type UseFormReturn } from "react-hook-form"
import { SendIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { useRef, useState } from "react"
import { toast } from "sonner"

export function PosterForm({ form }: { form: UseFormReturn<Message> }) {
  const [token, setToken] = useState("")
  const turnstile = useRef<TurnstileInstance>(null)
  const { resolvedTheme } = useTheme()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = form

  const send = async (values: Message) => {
    const sending = sendMessage({ ...values, token })
    toast.promise(sending, { loading: "Committing your message…", success: message => message, error: (message: string) => message })
    await sending.then(() => reset()).catch(() => {})
    setToken("")
    turnstile.current?.reset()
  }

  const invalid = (fields: FieldErrors<Message>) => Object.values(fields).forEach(field => toast.error(field.message))

  return (
    <form noValidate onSubmit={e => handleSubmit(send, invalid)(e)} data-vaul-no-drag>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" placeholder="Anyone" maxLength={80} autoComplete="off" {...register("name")} />
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" type="email" placeholder="you@example.com" maxLength={120} autoComplete="off" aria-invalid={!!errors.email} {...register("email", { pattern: { value: /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/, message: "That doesn’t look like an email. Leave it empty to stay anonymous." } })} />
          <FieldDescription>Only if you want a reply</FieldDescription>
        </Field>
        <Field data-invalid={!!errors.message}>
          <FieldLabel htmlFor="message">Message</FieldLabel>
          <Textarea id="message" rows={5} className="max-h-50" placeholder="Say what is on your mind" maxLength={2500} aria-invalid={!!errors.message} {...register("message", { validate: v => (!v.trim() ? "Say something first, I’m listening." : v.trim().length >= 25 || `A little more, please. ${25 - v.trim().length} more characters to go.`) })} />
        </Field>
        <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" {...register("website")} />
        <Turnstile ref={turnstile} siteKey={turnstileSiteKey} options={{ size: "flexible", theme: resolvedTheme === "dark" ? "dark" : "light" }} onSuccess={setToken} onExpire={() => setToken("")} onError={() => void toast.error("The human check isn’t working right now. Reload the page and try again.", { id: "turnstile" })} />
        <Button type="submit" size="lg" disabled={!token || isSubmitting}>
          {isSubmitting ? <Spinner /> : <SendIcon />}
          Send it
        </Button>
      </FieldGroup>
    </form>
  )
}
