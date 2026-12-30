import { Hero } from "@/components/hero"
import { About } from "@/components/about"
import { Make } from "@/components/make"
import { Stack } from "@/components/stack"
import { Snippet } from "@/components/snippet"
import { Contact } from "@/components/contact"
import { Poster } from "@/components/poster"
import { Toaster } from "sonner"

export function App() {
  return (
    <>
      <header></header>
      <main>
        <Hero />
        <About />
        <Make />
        <Stack />
        <Snippet />
        <Contact />
        <Poster />
      </main>
      <footer></footer>
      <Toaster />
    </>
  )
}
