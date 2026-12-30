import { Drawer } from "vaul"

export function Poster() {
  return (
    <Drawer.Root>
      <Drawer.Trigger>Open Drawer</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-background/25 backdrop-blur-[2px]" />
        <Drawer.Content className="bg-secondary h-fit w-full fixed bottom-0 p-2.5">
          <Drawer.Handle />
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
