import { Button } from "@/components/ui/button"
import { CheckIcon, CopyIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { cn } from "cn"

function CodeBlock({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="code-block" className={cn("group/code-block relative flex w-full min-w-0 flex-col overflow-hidden rounded-lg border border-input text-sm text-foreground has-[>[data-slot=code-block-content]:focus-visible]:border-ring has-[>[data-slot=code-block-content]:focus-visible]:ring-3 has-[>[data-slot=code-block-content]:focus-visible]:ring-ring/50 dark:bg-input/30", className)} {...props} />
}

function CodeBlockHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="code-block-header" className={cn("flex min-w-0 shrink-0 items-center gap-2 px-3 pt-3 text-muted-foreground", className)} {...props} />
}

function CodeBlockTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="code-block-title" className={cn("min-w-0 truncate font-sans text-sm font-medium text-foreground", className)} {...props} />
}

function CodeBlockContent({ className, lines, ...props }: React.ComponentProps<"pre"> & { lines: React.ReactNode[] }) {
  return (
    <pre data-slot="code-block-content" dir="ltr" tabIndex={0} className={cn("min-h-0 min-w-0 scroll-fade-x scrollbar-thin overflow-auto px-3 py-3 text-start font-mono leading-relaxed outline-none [counter-reset:line] group-has-data-[slot=code-block-header]/code-block:pt-2", className)} {...props}>
      <code data-slot="code-block-code" className="grid min-h-lh min-w-max grid-cols-[auto_1fr] content-start">
        {lines.map((line, i) => (
          <span key={i} data-slot="code-block-line" className="col-span-2 grid min-h-lh grid-cols-subgrid gap-x-3 [counter-increment:line] before:min-w-6 before:select-none before:text-end before:text-muted-foreground before:content-[counter(line)]">
            <span>{line}</span>
          </span>
        ))}
      </code>
    </pre>
  )
}

function CodeBlockCopyButton({ value, className }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timeout)
  }, [copied])

  return (
    <Button
      data-slot="code-block-copy-button"
      variant="ghost"
      size="icon-xs"
      aria-label={copied ? "Copied" : "Copy"}
      className={className}
      onClick={() =>
        navigator.clipboard
          .writeText(value)
          .then(() => setCopied(true))
          .catch(() => {})
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </Button>
  )
}

function CodeBlockFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="code-block-footer" className={cn("flex min-w-0 shrink-0 items-center gap-2 px-3 pb-3 text-muted-foreground", className)} {...props} />
}

export { CodeBlock, CodeBlockHeader, CodeBlockTitle, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter }
