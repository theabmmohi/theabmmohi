import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { SiFacebook, SiGithub, SiInstagram, SiTelegram } from "@icons-pack/react-simple-icons"
import { cn } from "cn"

const links = [
  { name: "GitHub", url: "https://github.com/theabmmohi", Icon: SiGithub },
  { name: "Telegram", url: "https://theabmmohi.t.me", Icon: SiTelegram },
  { name: "Facebook", url: "https://facebook.com/theabmmohi", Icon: SiFacebook },
  { name: "Instagram", url: "https://instagram.com/theabmmohi", Icon: SiInstagram }
]

export function Social() {
  return (
    <section id="contact" className="mx-auto max-w-4xl px-5 py-16">
      <Card className="py-8 text-center">
        <CardContent className="items-center">
          <h2 className="font-heading text-2xl font-bold tracking-tight">Find me everywhere as @theabmmohi</h2>
          <p className="text-muted-foreground">Read the code, send a message, or follow along while I learn.</p>
          <div className="grid w-full max-w-xs grid-cols-2 gap-2 md:max-w-xl md:grid-cols-4">
            {links.map(({ name, url, Icon }) => (
              <a key={name} href={url} target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "justify-start")}>
                <Icon />
                {name}
              </a>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
