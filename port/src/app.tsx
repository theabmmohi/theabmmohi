import { ThemeToggler } from "@/components/theme-toggler"
import { Snippet } from "@/components/sections/snippet"
import { Social } from "@/components/sections/social"
import { Poster } from "@/components/sections/poster"
import { About } from "@/components/sections/about"
import { Stack } from "@/components/sections/stack"
import { Hero } from "@/components/sections/hero"
import { Make } from "@/components/sections/make"
import { useTheme } from "next-themes"
import { Toaster } from "sonner"

export function App() {
  const { resolvedTheme } = useTheme()

  return (
    <>
      <header></header>
      <main>
        <div className="fixed right-0 bg-background/25 backdrop-blur-[1px] rounded-full m-2.5">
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
      <Toaster theme={resolvedTheme as undefined} />
    </>
  )
}
