import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import { ArrowUpRightIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { Drawer } from "vaul"
import { cn } from "cn"

export function Poster() {
  const isMobile = useIsMobile()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 100)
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
        <Drawer.Content onPointerDownOutside={e => (e.target as Element).closest("[data-sonner-toaster]") && e.preventDefault()} className="fixed z-50 bottom-0 left-0 right-0 m-auto flex h-fit w-full max-w-sm flex-col gap-1 rounded-t-4xl bg-secondary p-2.5 sm:inset-y-0 sm:left-auto sm:right-0 sm:m-0 sm:h-full sm:rounded-l-4xl sm:rounded-tr-none">
          {isMobile && <Drawer.Handle />}
          <div className="">
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Cumque dolorem facilis magnam corrupti. Dignissimos, error. Inventore eum in dolore. Id, perspiciatis aspernatur! Labore hic recusandae temporibus sint nihil ut nesciunt!</p>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
