import { ThemeToggler } from "@/components/theme-toggler"
import { Snippet } from "@/components/sections/snippet"
import { Social } from "@/components/sections/social"
import { Footer } from "@/components/sections/footer"
import { Poster } from "@/components/sections/poster"
import { About } from "@/components/sections/about"
import { Stack } from "@/components/sections/stack"
import { Hero } from "@/components/sections/hero"
import { Toaster } from "@/components/ui/sonner"
import { useTheme } from "next-themes"

export function App() {
  const { resolvedTheme } = useTheme()

  return (
    <>
      <header></header>
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-32 px-5 py-6">
        <div className="fixed right-5 z-50 rounded-full touch-none">
          <ThemeToggler />
        </div>
        <Hero />
        <About />
        <Stack />
        <Snippet />
        <Social />
        <Poster />
      </main>
      <Footer />
      <Toaster theme={resolvedTheme as undefined} position="top-center" swipeDirections={["left", "right", "top"]} className="select-none" />
    </>
  )
}
