import { Button } from "@/components/ui/button"
import { useEffect } from "react"
import { toast } from "sonner"
import { Drawer } from "vaul"

export function Poster() {
  useEffect(()=>{toast.success("Effect :)")},[])
  return (
    <Drawer.Root>
      <Button render={<Drawer.Trigger />}>Poster</Button>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-background/25 backdrop-blur-[2px]" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 bg-secondary h-fit w-full max-w-md rounded-t-4xl m-auto flex flex-col gap-1 p-2.5">
          <Drawer.Handle />
          <div className="">
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Cumque dolorem facilis magnam corrupti. Dignissimos, error. Inventore eum in dolore. Id, perspiciatis aspernatur! Labore hic recusandae temporibus sint nihil ut nesciunt!</p>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
