import { useEffect, useRef } from "react"

const blobs = [
  ["62vmax", "-18%", "-14%", "cyan"],
  ["48vmax", "48%", "6%", "sky"],
  ["40vmax", "-6%", "52%", "green"],
  ["52vmax", "52%", "58%", "cyan"],
  ["30vmax", "30%", "30%", "sky"]
]
const motion = [
  [0.0011, 0.0008, 0, 0.22, 0.26, 60],
  [0.0009, 0.0012, 2, 0.18, 0.22, -60],
  [0.0013, 0.001, 4, 0.26, 0.18, 60],
  [0.0008, 0.0011, 1, 0.2, 0.24, -60],
  [0.0014, 0.0009, 3, 0.24, 0.2, 60]
]
const colors = ["cyan", "sky", "green", "yellow"]
const targets = "main section:not(.hero) > h2, main [data-slot=card], main section:not(.hero) [data-slot=code-block], main .quote, main .nb-form, main #stack picture"

const run = (bg: HTMLElement, fx: HTMLElement) => {
  const root = document.documentElement
  const main = document.querySelector("main")!
  const abort = new AbortController()
  const passive = { passive: true, signal: abort.signal }
  const cursor = matchMedia("(hover: hover) and (pointer: fine)").matches ? fx.appendChild(document.createElement("div")) : null
  const hero = () => main.querySelectorAll<HTMLElement>(".hero > *")
  let cx = 0,
    cy = 0,
    tx = 0,
    ty = 0,
    mx = 0,
    my = 0,
    tmx = 0,
    tmy = 0,
    lx = -999,
    ly = -999,
    raf = 0,
    active = 0,
    placed = false

  const frame = () => {
    raf = 0
    cx += (tx - cx) * 0.22
    cy += (ty - cy) * 0.22
    mx += (tmx - mx) * 0.06
    my += (tmy - my) * 0.06
    if (cursor) cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`
    const sy = scrollY * 1.5
    motion.forEach(([fxr, fyr, p, ax, ay, k], i) => ((bg.children[i] as HTMLElement).style.transform = `translate3d(${Math.sin(sy * fxr + p) * ax * innerWidth + mx * k}px,${Math.cos(sy * fyr + p) * ay * innerHeight + my * k}px,0)`))
    const s = Math.min(scrollY, 700) * 1.5
    hero().forEach(el => {
      el.style.transform = `translate3d(0,${-0.2 * s}px,0)`
      el.style.opacity = String(Math.max(0, 1 - s * 0.0013))
    })
    if (Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(tmx - mx) + Math.abs(tmy - my) > 0.002) schedule()
  }
  const schedule = () => {
    raf ||= requestAnimationFrame(frame)
  }

  const pip = (x: number, y: number, size: number, drift: number, life: number, angle = Math.random() * Math.PI * 2, color = colors[Math.floor(Math.random() * colors.length)]) => {
    if (active >= 30) return
    active++
    const el = fx.appendChild(document.createElement("i"))
    el.style.cssText = `width:${size}px;height:${size}px;background:var(--${color})`
    const d = drift * (0.5 + Math.random())
    const ox = x - size / 2
    const oy = y - size / 2
    el.animate({ transform: [`translate(${ox}px,${oy}px) rotate(0deg) scale(1)`, `translate(${ox + Math.cos(angle) * d}px,${oy + Math.sin(angle) * d}px) rotate(${(Math.random() - 0.5) * 200}deg) scale(0.2)`], opacity: [1, 0] }, { duration: life, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" }).onfinish = () => {
      el.remove()
      active--
    }
  }

  const burst = (heart: Element) => {
    const r = heart.getBoundingClientRect()
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2
      const px = 16 * Math.sin(t) ** 3
      const py = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
      pip(r.left + r.width / 2 + px * 2, r.top + r.height / 2 - 40 + py * 2, 9, 34, 900, Math.atan2(py, px), i % 2 ? "sky" : "cyan")
    }
  }

  const aim = (e: PointerEvent) => {
    tx = e.clientX
    ty = e.clientY
    tmx = (tx / innerWidth - 0.5) * 2
    tmy = (ty / innerHeight - 0.5) * 2
    if (!placed) {
      cx = tx
      cy = ty
      placed = true
    }
    cursor?.classList.add("on")
    schedule()
  }

  addEventListener("scroll", schedule, passive)
  addEventListener("resize", schedule, passive)
  addEventListener(
    "pointerdown",
    e => {
      aim(e)
      const heart = (e.target as Element).closest("[aria-label='Pop a heart']")
      if (heart) burst(heart)
      else for (let i = 0; i < 8; i++) pip(e.clientX, e.clientY, 10 + Math.random() * 12, 80, 650)
    },
    passive
  )
  addEventListener(
    "click",
    e => {
      const heart = (e.target as Element).closest("[aria-label='Pop a heart']")
      if (heart && !e.detail) burst(heart)
    },
    passive
  )
  addEventListener(
    "pointermove",
    e => {
      aim(e)
      if (e.pointerType !== "mouse" || Math.hypot(e.clientX - lx, e.clientY - ly) < 38) return
      lx = e.clientX
      ly = e.clientY
      pip(lx, ly, 12, 14, 700)
    },
    passive
  )
  if (cursor) {
    cursor.className = "cursor"
    root.classList.add("no-cursor")
    addEventListener("pointerover", e => cursor.classList.toggle("hot", !!(e.target as Element).closest("a, button")), passive)
    root.addEventListener("pointerleave", () => cursor.classList.remove("on"), passive)
  }

  const io = new IntersectionObserver(
    entries =>
      entries.forEach(({ target, intersectionRatio, isIntersecting }) => {
        if (intersectionRatio >= 0.1) target.setAttribute("data-in", "")
        else if (!isIntersecting) target.removeAttribute("data-in")
      }),
    { threshold: [0, 0.1], rootMargin: "0px 0px -6% 0px" }
  )
  const watch = () =>
    main.querySelectorAll<HTMLElement>(targets).forEach(el => {
      if (el.hasAttribute("data-rv")) return
      const i = [...el.parentElement!.children].filter(child => child.hasAttribute("data-rv")).length
      el.setAttribute("data-rv", "")
      el.style.setProperty("--i", String(i))
      el.style.setProperty("--dir", el.tagName === "H2" || i % 2 === 0 ? "-1" : "1")
      io.observe(el)
    })
  const mo = new MutationObserver(watch)
  mo.observe(main, { childList: true, subtree: true })
  watch()
  schedule()

  return () => {
    abort.abort()
    cancelAnimationFrame(raf)
    io.disconnect()
    mo.disconnect()
    root.classList.remove("no-cursor")
    fx.replaceChildren()
    hero().forEach(el => el.removeAttribute("style"))
    main.querySelectorAll("[data-rv]").forEach(el => {
      el.removeAttribute("data-rv")
      el.removeAttribute("data-in")
    })
  }
}

export function Effects() {
  const bg = useRef<HTMLDivElement>(null)
  const fx = useRef<HTMLDivElement>(null)

  useEffect(() => (matchMedia("(prefers-reduced-motion: reduce)").matches ? undefined : run(bg.current!, fx.current!)), [])

  return (
    <>
      <div ref={bg} className="nb-bg" aria-hidden="true">
        {blobs.map(([w, l, t, c], i) => (
          <div key={i} style={{ width: w, height: w, left: l, top: t, background: `radial-gradient(closest-side, var(--${c}), transparent)` }} />
        ))}
      </div>
      <div ref={fx} className="nb-fx" aria-hidden="true" />
    </>
  )
}
