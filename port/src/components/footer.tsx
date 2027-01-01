export function Footer() {
  return (
    <footer className="mx-auto flex w-full max-w-4xl justify-end px-5 pt-5 pb-20">
      <p className="flex min-w-0 items-start gap-2.5 rounded-lg border bg-card px-5 py-2.5 font-mono text-sm leading-7">
        <span className="bg-primary px-2.5 font-bold text-primary-foreground">$</span>
        <span>
          git commit -m "made with&nbsp;
          <button type="button" aria-label="Pop a heart" className="inline-block cursor-pointer" onClick={e => e.currentTarget.animate({ transform: ["scale(1)", "scale(1.8) rotate(-12deg)", "scale(1)"] }, 350)}>
            🩵
          </button>
          &nbsp;by&nbsp;
          <wbr />
          <a href="https://claude.ai" target="_blank" rel="noreferrer" className="underline underline-offset-4">
            Claude
          </a>
          &nbsp;for&nbsp;
          <a href="https://theabmmohi.t.me" target="_blank" rel="noreferrer" className="underline underline-offset-4">
            @theabmmohi
          </a>
          "<span aria-hidden="true" className="inline-block h-[1.1em] w-[0.55em] animate-caret-blink bg-foreground align-text-bottom motion-reduce:animate-none" />
        </span>
      </p>
    </footer>
  )
}
