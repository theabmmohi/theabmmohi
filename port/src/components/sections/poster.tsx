import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import { Drawer } from "vaul"

export function Poster() {
  const isMobile = useIsMobile()

  return (
    <Drawer.Root direction={isMobile ? "bottom" : "right"}>
      <Button variant="outline" className="fixed right-5 bottom-5 z-50 h-10 bg-background/25 backdrop-blur-xs dark:bg-background/25" render={<Drawer.Trigger />}>
        Say it anonymously
      </Button>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-background/25 backdrop-blur-[2px]" />
        <Drawer.Content className="fixed z-50 bottom-0 left-0 right-0 m-auto flex h-fit w-full max-w-sm flex-col gap-1 rounded-t-4xl bg-secondary p-2.5 sm:inset-y-0 sm:left-auto sm:right-0 sm:m-0 sm:h-full sm:rounded-l-4xl sm:rounded-tr-none">
          {isMobile && <Drawer.Handle />}
          <div className="">
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Cumque dolorem facilis magnam corrupti. Dignissimos, error. Inventore eum in dolore. Id, perspiciatis aspernatur! Labore hic recusandae temporibus sint nihil ut nesciunt!</p>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
