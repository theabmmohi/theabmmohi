import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from "@/components/ui/code-block"
import { Skeleton } from "@/components/ui/skeleton"
import { FileCodeIcon } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"

const SOURCE = "https://raw.githubusercontent.com/theabmmohi/theabmmohi/main/readme.md"

export function About() {
  const [code, setCode] = useState<ReactNode[] | null>()

  useEffect(() => {
    fetch(SOURCE)
      .then(res => (res.ok ? res.text() : ""))
      .then(text => {
        const yml = text.match(/```yml\r?\n([\s\S]*?)\r?\n```/)?.[1]
        return yml ? import("@/lib/highlighter").then(m => m.highlightCode(yml)).catch(() => yml.split("\n")) : null
      })
      .then(setCode)
      .catch(() => setCode(null))
  }, [])

  return (
    <section id="about" className="mx-auto max-w-4xl px-5 py-16">
      <h2 className="mb-6 font-heading text-3xl font-bold tracking-tight">About me</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <CodeBlock>
          <CodeBlockHeader>
            <FileCodeIcon className="size-4" />
            <CodeBlockTitle>about.yml</CodeBlockTitle>
          </CodeBlockHeader>
          {code === undefined ? (
            <div className="px-3 pt-2 pb-3 font-mono leading-relaxed">
              {["w-2/5", "w-4/5", "w-3/4", "w-3/5", "w-1/2", "w-1/2", "w-2/3"].map((w, i) => (
                <div key={i} className="flex h-lh items-center">
                  <Skeleton className={`h-4 ${w}`} />
                </div>
              ))}
            </div>
          ) : (
            <CodeBlockContent lines={code ?? ["Couldn't load from GitHub"]} />
          )}
        </CodeBlock>
        <figure className="flex flex-col justify-center gap-2 rounded-lg border bg-secondary p-6 text-secondary-foreground">
          <blockquote className="text-2xl font-semibold">“A true warrior doesn’t need a sword.”</blockquote>
          <figcaption className="text-sm text-muted-foreground">Thors, Vinland Saga</figcaption>
        </figure>
      </div>
    </section>
  )
}
