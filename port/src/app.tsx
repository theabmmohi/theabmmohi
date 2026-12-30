import { ThemeToggler } from "@/components/theme-toggler"
import { Snippet } from "@/components/sections/snippet"
import { Social } from "@/components/sections/social"
import { Poster } from "@/components/sections/poster"
import { About } from "@/components/sections/about"
import { Stack } from "@/components/sections/stack"
import { Hero } from "@/components/sections/hero"
import { Make } from "@/components/sections/make"
import { useTheme } from "next-themes"
import * as sonner from "sonner"

export function App() {
  const { resolvedTheme } = useTheme()

  return (
    <>
      <header></header>
      <main>
        <ThemeToggler />
        <Hero />
        <About />
        <Make />
        <Stack />
        <Snippet />
        <Social />
        <Poster />
      </main>
      <footer></footer>
      <sonner.Toaster theme={resolvedTheme as sonner.ToasterProps["theme"]} />
    </>
  )
}
