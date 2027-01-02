export function Hero() {
  return (
    <section className="hero flex min-h-[calc(100svh-2.5rem)] flex-col items-center justify-center gap-10 text-center md:flex-row md:text-left">
      <img src="https://github.com/theabmmohi.png" alt="Avatar" width={360} height={360} fetchPriority="high" className="size-56 shrink-0 rounded-4xl border shadow-lg" />
      <div className="flex flex-col items-center gap-5 md:items-start">
        <p className="sticker rounded-full border bg-secondary px-2.5 py-1 font-heading text-xs text-secondary-foreground">Turning curiosity into code</p>
        <h1 className="font-heading text-6xl font-bold tracking-tighter sm:text-8xl">Im ABM</h1>
        <p className="lead max-w-[40ch] text-lg text-muted-foreground sm:text-xl">I build Telegram bots, MCP servers, React components, and the odd bit of hardware. Learning every day, mostly in TypeScript.</p>
      </div>
    </section>
  )
}
