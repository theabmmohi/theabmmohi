import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const styles = { shadcn: "S", neubrutalism: "N" }

export function StyleToggler() {
  const [style, setStyle] = useState<keyof typeof styles>(() => (localStorage.getItem("style") === "neubrutalism" ? "neubrutalism" : "shadcn"))

  useEffect(() => {
    document.documentElement.dataset.style = style
    localStorage.setItem("style", style)
  }, [style])

  const switchStyle = () => {
    const next = style === "shadcn" ? "neubrutalism" : "shadcn"
    setStyle(next)
    toast.success(`Switched to ${next} style`)
  }

  return (
    <Button variant="outline" size="icon" aria-label="Switch style" className="fixed top-5 left-5 z-50 size-10 touch-none overflow-hidden rounded-full bg-background/25 backdrop-blur-xs dark:bg-background/25" onClick={switchStyle}>
      <span className="relative size-5">
        {Object.entries(styles).map(([key, letter]) => (
          <span key={key} className="absolute inset-0 flex items-center justify-center font-heading text-lg font-bold transition-transform duration-300 ease-out" style={{ transform: `translateY(${key === style ? 0 : -200}%)` }}>
            {letter}
          </span>
        ))}
      </span>
    </Button>
  )
}
