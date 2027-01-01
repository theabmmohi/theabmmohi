import { CodeBlock, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockTitle } from "@/components/ui/code-block"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ChevronDownIcon, ClockAlertIcon, ExternalLinkIcon, FileCodeIcon, FileIcon, FileJsonIcon, FileTerminalIcon, FileTextIcon } from "lucide-react"
import { getText, gists, type Gist } from "@/lib/api"
import { useEffect, useState, type ReactNode } from "react"
import { cn } from "cn"

const icons = { tsx: FileCodeIcon, ts: FileCodeIcon, jsx: FileCodeIcon, js: FileCodeIcon, py: FileCodeIcon, css: FileCodeIcon, html: FileCodeIcon, json: FileJsonIcon, sh: FileTerminalIcon, md: FileTextIcon, txt: FileTextIcon, yml: FileTextIcon }

const CodeSkeleton = () => (
  <div className="flex flex-col gap-2 px-3 pt-2 pb-3 font-mono leading-relaxed">
    <div className="h-[10lh]">
      {["w-1/4", "w-0", "w-4/5", "w-3/4", "w-4/5", "w-2/3", "w-3/5", "w-1/2", "w-2/5", "w-0"].map((w, i) => (
        <div key={i} className="flex h-lh items-center">
          <Skeleton className={`h-4 ${w}`} />
        </div>
      ))}
    </div>
    <Skeleton className="h-6 w-24 self-center" />
  </div>
)

function GistFile({ name, url }: { name: string; url: string }) {
  const [file, setFile] = useState<{ code: string; lines: ReactNode[] } | null>()
  const [open, setOpen] = useState(false)
  const ext = name.split(".").pop()!.toLowerCase()
  const Icon = icons[ext as keyof typeof icons] ?? FileIcon

  useEffect(() => {
    getText(url)
      .then(async text => {
        if (text === null) return null
        const code = text.replace(/\n$/, "")
        const lines = await import("@/lib/highlighter").then(m => m.highlightCode(code, ext)).catch(() => code.split("\n"))
        return { code, lines }
      })
      .then(setFile)
  }, [url, ext])

  return (
    <CodeBlock>
      <CodeBlockHeader>
        <Icon className="size-4 shrink-0" />
        <CodeBlockTitle className="flex-1">{name}</CodeBlockTitle>
        {file && <CodeBlockCopyButton value={file.code} />}
      </CodeBlockHeader>
      {file === undefined ? <CodeSkeleton /> : <CodeBlockContent lines={file?.lines ?? ["Couldn't load this file"]} className={file && file.lines.length > 10 && !open ? "max-h-[calc(10lh+0.5rem)] scroll-fade-y overflow-y-hidden pb-0" : undefined} />}
      {file && file.lines.length > 10 && (
        <CodeBlockFooter className="justify-center pt-1">
          <Button variant="ghost" size="xs" aria-expanded={open} onClick={() => setOpen(!open)}>
            <ChevronDownIcon className={open ? "rotate-180" : undefined} />
            {open ? "Show less" : "Show more"}
          </Button>
        </CodeBlockFooter>
      )}
    </CodeBlock>
  )
}

export function Snippet() {
  const [list, setList] = useState<Gist[] | number | null>()

  useEffect(() => {
    gists.then(setList)
  }, [])

  return (
    <section id="snippet" className="flex flex-col gap-5">
      <h2 className="font-heading text-3xl font-bold tracking-tight">Snippets</h2>
      <div className="grid gap-5">
        {list === undefined && (
          <Card>
            <CardHeader>
              <Skeleton className="h-11 flex-1 sm:h-7" />
              <Skeleton className="h-7 w-16" />
            </CardHeader>
            <CardContent>
              <CodeBlock>
                <CodeBlockHeader>
                  <Skeleton className="h-5 w-40" />
                </CodeBlockHeader>
                <CodeSkeleton />
              </CodeBlock>
            </CardContent>
          </Card>
        )}
        {list === null && <p className="text-muted-foreground">Couldn't load gists from GitHub</p>}
        {typeof list === "number" && (
          <Card role="alert" className="bg-destructive/5 ring-destructive/30">
            <CardHeader className="justify-start text-destructive">
              <ClockAlertIcon className="size-5 shrink-0" />
              <CardTitle>GitHub rate limit reached</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Too many requests from your network. {list ? `Try again after ${new Date(list * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.` : "Try again later."}</p>
              <a href="https://gist.github.com/theabmmohi" target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: "outline", size: "sm", className: "self-start" }))}>
                View gists on GitHub
                <ExternalLinkIcon />
              </a>
            </CardContent>
          </Card>
        )}
        {Array.isArray(list) &&
          list.map(gist => (
            <Card key={gist.id}>
              <CardHeader>
                <CardTitle>{gist.description || Object.keys(gist.files)[0]}</CardTitle>
                <a href={gist.html_url} target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                  Gist
                  <ExternalLinkIcon />
                </a>
              </CardHeader>
              <CardContent>
                {Object.values(gist.files).map(file => (
                  <GistFile key={file.filename} name={file.filename} url={file.raw_url} />
                ))}
              </CardContent>
            </Card>
          ))}
      </div>
    </section>
  )
}
