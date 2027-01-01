import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/ui/spinner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { sendMessage, type Message } from "@/lib/api"
import { turnstileSiteKey } from "@/lib/creds"
import { type UseFormReturn } from "react-hook-form"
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
    const { success, message } = await sendMessage({ ...values, token })
    toast[success ? "success" : "error"](message)
    if (success) reset()
    setToken("")
    turnstile.current?.reset()
  }

  return (
    <form noValidate onSubmit={e => handleSubmit(send)(e)} data-vaul-no-drag>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" placeholder="Anyone" maxLength={80} autoComplete="off" {...register("name")} />
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" type="email" placeholder="you@example.com" maxLength={120} autoComplete="off" aria-invalid={!!errors.email} {...register("email", { pattern: { value: /^\S+@\S+\.\S+$/, message: "That email looks broken" } })} />
          <FieldDescription>Only if you want a reply</FieldDescription>
          <FieldError errors={[errors.email]} />
        </Field>
        <Field data-invalid={!!errors.message}>
          <FieldLabel htmlFor="message">Message</FieldLabel>
          <Textarea id="message" rows={5} className="max-h-50" placeholder="Say what is on your mind" maxLength={2500} aria-invalid={!!errors.message} {...register("message", { validate: v => v.trim().length >= 25 || "Write at least 25 characters" })} />
          <FieldError errors={[errors.message]} />
        </Field>
        <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" {...register("website")} />
        <Turnstile ref={turnstile} siteKey={turnstileSiteKey} options={{ size: "flexible", theme: resolvedTheme === "dark" ? "dark" : "light" }} onSuccess={setToken} onExpire={() => setToken("")} />
        <Button type="submit" size="lg" disabled={!token || isSubmitting}>
          {isSubmitting ? <Spinner /> : <SendIcon />}
          Send it
        </Button>
      </FieldGroup>
    </form>
  )
}
