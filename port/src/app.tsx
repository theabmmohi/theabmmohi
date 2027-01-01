import { ThemeToggler } from "@/components/theme-toggler"
import { Snippet } from "@/components/sections/snippet"
import { Social } from "@/components/sections/social"
import { Poster } from "@/components/sections/poster"
import { About } from "@/components/sections/about"
import { Stack } from "@/components/sections/stack"
import { Hero } from "@/components/sections/hero"
import { Make } from "@/components/sections/make"
import { Toaster } from "@/components/ui/sonner"
import { useTheme } from "next-themes"

export function App() {
  const { resolvedTheme } = useTheme()

  return (
    <>
      <header></header>
      <main>
        <div className="fixed bottom-0 right-0 z-50 bg-background/50 backdrop-blur-xs rounded-full m-5 touch-none">
          <ThemeToggler />
        </div>
        <Hero />
        <About />
        <Make />
        <Stack />
        <Snippet />
        <Social />
        <Poster />
      </main>
      <footer></footer>
      <Toaster theme={resolvedTheme as undefined} position="top-center" swipeDirections={["left", "right", "top"]} className="select-none" />
    </>
  )
}
