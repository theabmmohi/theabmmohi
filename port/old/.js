if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("js")

document.addEventListener("DOMContentLoaded", function () {
  var root = document.documentElement
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

  // One animation frame loop. It only runs while something is moving, and it only writes
  // transform/opacity on a few elements, so the browser never has to restyle the page.
  var blobs = Array.prototype.slice.call(document.querySelectorAll(".bg .blob"))
  var motion = [
    { fx: 0.0011, fy: 0.0008, p: 0, ax: 0.22, ay: 0.26, k: 60 },
    { fx: 0.0009, fy: 0.0012, p: 2, ax: 0.18, ay: 0.22, k: -60 },
    { fx: 0.0013, fy: 0.001, p: 4, ax: 0.26, ay: 0.18, k: 60 },
    { fx: 0.0008, fy: 0.0011, p: 1, ax: 0.2, ay: 0.24, k: -60 },
    { fx: 0.0014, fy: 0.0009, p: 3, ax: 0.24, ay: 0.2, k: 60 }
  ]
  var heroEls = Array.prototype.slice.call(document.querySelectorAll(".hero .avatar, .hero .intro"))
  var vw = window.innerWidth,
    vh = window.innerHeight
  var scrollY = 0,
    lastHero = -1
  var cx = 0,
    cy = 0,
    tx = 0,
    ty = 0,
    mx = 0,
    my = 0,
    tmx = 0,
    tmy = 0
  var raf = 0,
    placed = false

  var fx = document.createElement("div")
  fx.className = "fx"
  fx.setAttribute("aria-hidden", "true")
  document.body.appendChild(fx)

  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
  var cur = null
  if (fine) {
    cur = document.createElement("div")
    cur.className = "cursor"
    fx.appendChild(cur)
    root.classList.add("no-cursor")
    document.addEventListener("pointerover", function (e) {
      cur.classList.toggle("hot", !!(e.target.closest && e.target.closest("a, button")))
    })
    root.addEventListener("pointerleave", function () {
      cur.classList.remove("on")
    })
  }

  function paint() {
    var sy = scrollY * 1.5
    for (var i = 0; i < blobs.length; i++) {
      var m = motion[i]
      var x = Math.sin(sy * m.fx + m.p) * m.ax * vw + mx * m.k
      var y = Math.cos(sy * m.fy + m.p) * m.ay * vh + my * m.k
      blobs[i].style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)"
    }
    // The intro drifts up and fades only while the first screen is still visible.
    var hy = Math.min(scrollY, 700)
    if (hy !== lastHero) {
      lastHero = hy
      var s = hy * 1.5
      var o = Math.max(0, 1 - s * 0.0013).toFixed(3)
      var t = "translate3d(0," + (-0.2 * s).toFixed(1) + "px,0)"
      for (var j = 0; j < heroEls.length; j++) {
        heroEls[j].style.transform = t
        heroEls[j].style.opacity = o
      }
    }
  }

  function frame() {
    raf = 0
    cx += (tx - cx) * 0.22
    cy += (ty - cy) * 0.22
    mx += (tmx - mx) * 0.06
    my += (tmy - my) * 0.06
    if (cur) cur.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)"
    paint()
    if (Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(tmx - mx) + Math.abs(tmy - my) > 0.002) schedule()
  }

  function schedule() {
    if (!raf) raf = requestAnimationFrame(frame)
  }

  function aim(p) {
    tx = p.clientX
    ty = p.clientY
    tmx = (tx / vw - 0.5) * 2
    tmy = (ty / vh - 0.5) * 2
    if (!placed) {
      cx = tx
      cy = ty
      placed = true
    }
    if (cur) cur.classList.add("on")
    schedule()
  }

  window.addEventListener(
    "scroll",
    function () {
      scrollY = window.scrollY
      schedule()
    },
    { passive: true }
  )
  window.addEventListener("resize", function () {
    vw = window.innerWidth
    vh = window.innerHeight
    schedule()
  })

  // Particles: capped so a burst of taps or a fast mouse can never pile up dozens of layers.
  var colors = ["var(--cyan)", "var(--sky)", "var(--green)", "var(--yellow)"]
  var active = 0
  function pip(x, y, size, drift, life, angle, color) {
    if (active >= 30) return
    active++
    var el = document.createElement("i")
    el.className = "pip"
    el.style.width = el.style.height = size + "px"
    el.style.background = color || colors[Math.floor(Math.random() * colors.length)]
    fx.appendChild(el)
    var a = angle === undefined ? Math.random() * Math.PI * 2 : angle
    var d = drift * (0.5 + Math.random())
    var ox = x - size / 2
    var oy = y - size / 2
    var spin = (Math.random() - 0.5) * 200
    el.animate(
      [
        {
          transform: "translate(" + ox + "px," + oy + "px) rotate(0deg) scale(1)",
          opacity: 1
        },
        {
          transform: "translate(" + (ox + Math.cos(a) * d) + "px," + (oy + Math.sin(a) * d) + "px) rotate(" + spin + "deg) scale(0.2)",
          opacity: 0
        }
      ],
      { duration: life, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" }
    ).onfinish = function () {
      el.remove()
      active--
    }
  }
  var lx = -999,
    ly = -999
  function trail(x, y) {
    if (Math.hypot(x - lx, y - ly) < 38) return
    lx = x
    ly = y
    pip(x, y, 12, 14, 700)
  }

  // The heart in the footer pops a heart-shaped ring of squares that drifts outward.
  var heart = document.querySelector(".heart")
  function heartBurst() {
    var r = heart.getBoundingClientRect()
    var hx = r.left + r.width / 2
    var hy = r.top + r.height / 2 - 40
    for (var i = 0; i < 16; i++) {
      var t = (i / 16) * Math.PI * 2
      var px = 16 * Math.pow(Math.sin(t), 3)
      var py = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
      pip(hx + px * 2, hy + py * 2, 9, 34, 900, Math.atan2(py, px), i % 2 ? "var(--sky)" : "var(--cyan)")
    }
    heart.animate([{ transform: "scale(1)" }, { transform: "scale(1.6) rotate(-12deg)" }, { transform: "scale(1)" }], { duration: 350, easing: "ease-out" })
  }
  if (heart) {
    heart.addEventListener("click", function (e) {
      if (e.detail === 0) heartBurst()
    })
  }

  window.addEventListener(
    "pointerdown",
    function (e) {
      aim(e)
      if (heart && e.target.closest && e.target.closest(".heart")) {
        heartBurst()
        return
      }
      for (var i = 0; i < 8; i++) pip(e.clientX, e.clientY, 10 + Math.random() * 12, 80, 650)
    },
    { passive: true }
  )
  // Touch scrolling is left to the browser: only a mouse leaves a trail.
  window.addEventListener(
    "pointermove",
    function (e) {
      aim(e)
      if (e.pointerType === "mouse") trail(e.clientX, e.clientY)
    },
    { passive: true }
  )

  if (!("IntersectionObserver" in window)) {
    root.classList.remove("js")
    return
  }
  var els = document.querySelectorAll("section:not(.hero) h2, section:not(.hero) .box, .chips li")
  var seen = new Map()
  els.forEach(function (el) {
    var i = seen.get(el.parentElement) || 0
    seen.set(el.parentElement, i + 1)
    el.classList.add("rv")
    el.style.setProperty("--i", i)
    el.style.setProperty("--dir", el.tagName === "H2" || i % 2 === 0 ? -1 : 1)
  })
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (en) {
        if (en.intersectionRatio >= 0.1) {
          en.target.classList.add("in")
        } else if (!en.isIntersecting) {
          en.target.classList.remove("in")
        }
      })
    },
    { threshold: [0, 0.1], rootMargin: "0px 0px -6% 0px" }
  )
  els.forEach(function (el) {
    io.observe(el)
  })

  scrollY = window.scrollY
  schedule()
})

document.addEventListener("DOMContentLoaded", () => {
  const ENDPOINT = "https://poster.stupids.workers.dev"
  const form = document.getElementById("inbox")
  const send = form.querySelector(".send")
  const label = send.querySelector(".label")
  const status = form.querySelector(".status")
  const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches
  const RETRYABLE = /^(?:110600|110620|200500|300\d{3}|600\d{3})$/
  const MAX_RETRIES = 3
  const EMAIL = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/

  const schema = {
    name: { max: 80 },
    email: { max: 120, email: true },
    message: { min: 25, max: 2500 },
    token: { min: 1, max: 2500 }
  }

  const LABELS = { idle: "Send it", loading: "Sending", success: "Committed", error: "Not sent" }
  const SAY = {
    idle: "Want to say something?",
    checking: "Quietly checking you’re human…",
    ready: "All clear. Say what you like.",
    tick: "One quick tick of the box and you’re in.",
    sending: "Committing your message…",
    timedOut: "That check timed out. Checking again…",
    hiccup: "Small hiccup. Trying the check again…",
    broken: "The human check isn’t working right now. Reload the page and try again.",
    notDone: "The human check isn’t done yet. One moment.",
    fix: "A few things need a look.",
    captcha: "The human check didn’t pass. Give it another go.",
    other: "Something went wrong on my side. Try again.",
    codes: {
      0: "Couldn’t reach the server. Check your connection and try again.",
      403: "This page isn’t allowed to send messages.",
      413: "That’s a long one. Trim it a little and try again.",
      429: "Easy there, too many messages. Try again in a minute.",
      502: "Couldn’t deliver it just now. Try again in a moment."
    },
    field: { name: "Check this name.", email: "That doesn’t look like an email.", message: "Check your message." },
    empty: "Say something first, I’m listening.",
    more: n => `A little more, please. ${n} more characters to go.`,
    long: max => `Keep it under ${max.toLocaleString("en-US")} characters.`,
    email: "That doesn’t look like an email. Leave it empty to stay anonymous."
  }

  let widgetId = null
  let ready = false
  let busy = false
  let holding = false
  let focused = false
  let retries = 0
  let state = "idle"
  let stateTimer = 0
  let holdTimer = 0

  const rearm = () => {
    if (widgetId === null) return
    turnstile.reset(widgetId)
    turnstile.execute(widgetId)
  }

  const say = (text, kind) => {
    status.textContent = text
    status.className = "status " + kind
  }

  const hold = (text, kind, ms = 5000) => {
    say(text, kind)
    holding = true
    clearTimeout(holdTimer)
    if (ms) holdTimer = setTimeout(release, ms)
  }

  const rest = () => {
    if (ready) say(SAY.ready, "ready")
    else if (focused) say(SAY.checking, "wait")
    else say(SAY.idle, "idle")
  }

  const release = () => {
    holding = false
    clearTimeout(holdTimer)
    rest()
  }

  const setError = (key, text) => {
    const input = form.elements.namedItem(key)
    const out = form.querySelector("#err-" + key)
    if (!input || !out) return text && hold(text, "err")
    out.textContent = text
    if (text) input.setAttribute("aria-invalid", "true")
    else input.removeAttribute("aria-invalid")
  }

  const validate = data => {
    const errors = {}
    for (const [key, rule] of Object.entries(schema)) {
      const value = (data[key] ?? "").trim()
      if (rule.min && value.length < rule.min) errors[key] = key === "message" ? (value ? SAY.more(rule.min - value.length) : SAY.empty) : SAY.notDone
      else if (value.length > rule.max) errors[key] = SAY.long(rule.max)
      else if (rule.email && value && !EMAIL.test(value)) errors[key] = SAY.email
    }
    return errors
  }

  const sync = () => {
    send.disabled = !ready || busy || state !== "idle"
  }

  const setState = next => {
    state = next
    send.dataset.state = next
    label.textContent = LABELS[next]
    if (motion)
      label.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "none" }
        ],
        { duration: 220, easing: "ease-out" }
      )
    sync()
  }

  const settle = next => {
    setState(next)
    clearTimeout(stateTimer)
    stateTimer = setTimeout(() => setState("idle"), 2600)
  }

  const shake = () => {
    if (motion) send.animate([{ translate: "0" }, { translate: "-8px" }, { translate: "8px" }, { translate: "-5px" }, { translate: "5px" }, { translate: "0" }], { duration: 360 })
  }

  const fail = (code, body) => {
    let shown = false
    for (const issue of Array.isArray(body.error) ? body.error : []) {
      const key = issue.path?.[0]
      if (typeof key === "string" && SAY.field[key]) {
        setError(key, SAY.field[key])
        shown = true
      }
    }
    if (shown) hold(SAY.fix, "err")
    else if (body.message === "Captcha failed") hold(SAY.captcha, "err")
    else hold(SAY.codes[code] || SAY.other, "err")
    shake()
    settle("error")
  }

  window.initTurnstile = () => {
    widgetId = turnstile.render("#turnstile", {
      "response-field-name": "token",
      sitekey: "0x4AAAAAAGpMpjT3QvhEymIF",
      appearance: "interaction-only",
      execution: "execute",
      size: "flexible",
      theme: "auto",
      callback: () => {
        retries = 0
        ready = true
        if (!holding) rest()
        sync()
      },
      "before-interactive-callback": () => {
        if (!holding) say(SAY.tick, "wait")
      },
      "after-interactive-callback": () => {
        if (!holding) rest()
      },
      "error-callback": code => {
        ready = false
        sync()
        if (RETRYABLE.test(code) && retries++ < MAX_RETRIES) {
          if (!holding) say(SAY.hiccup, "wait")
          return rearm()
        }
        hold(SAY.broken, "err", 0)
      },
      "expired-callback": () => {
        ready = false
        sync()
        if (!holding) say(SAY.timedOut, "wait")
        rearm()
      }
    })
    if (focused) turnstile.execute(widgetId)
  }

  form.addEventListener(
    "focusin",
    () => {
      focused = true
      if (!holding) rest()
      if (widgetId !== null) turnstile.execute(widgetId)
    },
    { once: true }
  )

  form.addEventListener("input", event => {
    if (event.target.name) setError(event.target.name, "")
  })

  form.addEventListener("submit", async event => {
    event.preventDefault()
    if (busy || !ready) return
    release()
    const data = Object.fromEntries(new FormData(form))
    for (const key of ["name", "email", "message"]) data[key] = (data[key] ?? "").trim()
    const errors = validate(data)
    for (const key of Object.keys(schema)) setError(key, errors[key] ?? "")
    const first = Object.keys(errors).find(key => form.elements.namedItem(key))
    if (Object.keys(errors).length) {
      if (first) hold(SAY.fix, "err")
      shake()
      if (first) form.elements.namedItem(first).focus()
      return
    }

    busy = true
    setState("loading")
    say(SAY.sending, "wait")
    try {
      const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      const body = await res.json().catch(() => ({}))
      if (res.ok && body.success) {
        form.reset()
        hold(body.message || "Committed to my inbox. Thanks for saying it!", "ok")
        settle("success")
      } else fail(res.status, body)
    } catch {
      fail(0, {})
    } finally {
      busy = false
      ready = false
      rearm()
      sync()
    }
  })

  const api = document.createElement("script")
  api.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=initTurnstile"
  document.head.appendChild(api)
})
