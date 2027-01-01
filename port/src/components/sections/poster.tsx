import { PosterForm } from "@/components/poster-form"
import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import { ArrowUpRightIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import type { Message } from "@/lib/api"
import { useEffect, useState } from "react"
import { Drawer } from "vaul"
import { cn } from "cn"

export function Poster() {
  const isMobile = useIsMobile()
  const form = useForm<Message>({ defaultValues: { name: "", email: "", message: "", website: "" } })
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <Drawer.Root direction={isMobile ? "bottom" : "right"}>
      <Button variant="outline" className={cn("fixed right-5 bottom-5 z-50 h-10 bg-background/25 backdrop-blur-xs dark:bg-background/25", !scrolled && "invisible translate-y-5 opacity-0")} render={<Drawer.Trigger />}>
        Say it anonymously
        <ArrowUpRightIcon className="text-cyan-500" />
      </Button>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-background/25 backdrop-blur-[2px]" />
        <Drawer.Content onPointerDownOutside={e => (e.target as Element).closest("[data-sonner-toaster]") && e.preventDefault()} className="fixed z-50 bottom-0 left-0 right-0 m-auto flex h-fit max-h-[90svh] w-full max-w-sm flex-col gap-1 rounded-t-4xl bg-secondary p-2.5 sm:inset-y-0 sm:left-auto sm:right-0 sm:m-0 sm:h-full sm:max-h-none sm:rounded-l-4xl sm:rounded-tr-none">
          {isMobile && <Drawer.Handle />}
          <div className="flex flex-col gap-5 overflow-y-auto p-2.5">
            <div className="flex flex-col gap-1">
              <Drawer.Title className="font-heading text-2xl font-bold tracking-tight">Say it anonymously</Drawer.Title>
              <Drawer.Description className="text-sm text-muted-foreground">No name. No email. No problem.</Drawer.Description>
            </div>
            <PosterForm form={form} />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
