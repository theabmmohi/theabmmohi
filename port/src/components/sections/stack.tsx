import { Skeleton } from "@/components/ui/skeleton"
import { readme } from "@/lib/readme"
import { useEffect, useState } from "react"

export function Stack() {
  const [badges, setBadges] = useState<string[][]>()

  useEffect(() => {
    readme.then(text => {
      const block = text.match(/TECH-STACK:START([\s\S]*?)TECH-STACK:END/)?.[1] ?? ""
      setBadges([...block.matchAll(/<img src="([^"]+)" alt="([^"]+)"/g)].map(([, src, alt]) => [src, alt]))
    })
  }, [])

  return (
    <section id="stack" className="mx-auto max-w-4xl px-5 py-16">
      <h2 className="mb-6 font-heading text-3xl font-bold tracking-tight">Stack</h2>
      <div className="flex flex-wrap gap-2">
        {badges?.map(([src, alt]) => (
          <picture key={alt}>
            <img src={src} alt={alt} className="h-7" />
          </picture>
        )) ?? ["w-28", "w-28", "w-20", "w-20", "w-16", "w-16", "w-18", "w-22", "w-22", "w-20"].map((w, i) => <Skeleton key={i} className={`h-7 rounded-none ${w}`} />)}
        {badges?.length === 0 && <p className="text-muted-foreground">Couldn't load from GitHub</p>}
      </div>
    </section>
  )
}
