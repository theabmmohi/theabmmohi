import { Effects } from "@/components/neubrutalism/effects"
import { Message } from "@/components/neubrutalism/message"
import { ThemeToggler } from "@/components/theme-toggler"
import { StyleToggler } from "@/components/style-toggler"
import { Snippet } from "@/components/sections/snippet"
import { Social } from "@/components/sections/social"
import { Footer } from "@/components/footer"
import { Poster } from "@/components/sections/poster"
import { About } from "@/components/sections/about"
import { Stack } from "@/components/sections/stack"
import { Hero } from "@/components/sections/hero"
import { Toaster } from "@/components/ui/sonner"
import { useTheme } from "next-themes"
import { useStyle } from "@/lib/style"

export function App() {
  const { resolvedTheme } = useTheme()
  const old = useStyle() === "neubrutalism"

  return (
    <>
      {old && <Effects />}
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-10 p-5">
        <StyleToggler />
        <ThemeToggler />
        <Hero />
        <About />
        <Stack />
        <Snippet />
        <Social />
        {old ? <Message /> : <Poster />}
      </main>
      <Footer />
      <Toaster theme={resolvedTheme as undefined} position="top-center" swipeDirections={["left", "right", "top"]} className="pointer-events-auto select-none" />
    </>
  )
}
