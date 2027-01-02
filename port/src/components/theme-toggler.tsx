"use client"

import { Skeleton } from "@/components/ui/skeleton"
import { Sun, Moon, Contrast } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { toast } from "sonner"
import { cn } from "cn"

const icons = { light: Sun, dark: Moon, system: Contrast }
const order = ["light", "dark", "system"] as const
const y = [0, -200, 200]
const float = "fixed right-5 bottom-5 z-50 touch-none"

export function ThemeToggler({ className }: React.ComponentProps<typeof Button>) {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()

  const cur = order.indexOf(order.find(t => t === theme) ?? "system")
  useEffect(() => (() => setMounted(true))(), [])
  if (!mounted) return <Skeleton className={cn(float, "size-10 rounded-full", className)} />

  const switchTheme = () => {
    const next = order[(cur + 1) % order.length]
    setTheme(next)
    toast.success(`Switched to ${next} theme`)
  }

  return (
    <Button variant="outline" size="icon" className={cn(float, "size-10 overflow-hidden rounded-full bg-background/25 backdrop-blur-xs dark:bg-background/25", className)} onClick={switchTheme}>
      <span className="relative size-5">
        {order.map((key, i) => {
          const d = (i - cur + 3) % 3
          const Icon = icons[key]
          return <Icon key={key} className={`absolute inset-0 size-full ${d !== 1 ? "transition-transform duration-300 ease-out" : ""}`} style={{ transform: `translateY(${y[d]}%)` }} />
        })}
      </span>
    </Button>
  )
}
