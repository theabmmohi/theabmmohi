if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("js")

document.addEventListener("DOMContentLoaded", function () {
  var root = document.documentElement
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  var busy = false
  function update() {
    root.style.setProperty("--sy", String(window.scrollY * 1.5))
    busy = false
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!busy) {
        busy = true
        requestAnimationFrame(update)
      }
    },
    { passive: true }
  )

  var fx = document.createElement("div")
  fx.className = "fx"
  fx.setAttribute("aria-hidden", "true")
  document.body.appendChild(fx)
  var colors = ["var(--cyan)", "var(--sky)", "var(--green)", "var(--yellow)"]
  function pip(x, y, size, drift, life) {
    var el = document.createElement("i")
    el.className = "pip"
    el.style.width = el.style.height = size + "px"
    el.style.background = colors[Math.floor(Math.random() * colors.length)]
    fx.appendChild(el)
    var a = Math.random() * Math.PI * 2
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
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
  var cur = null
  var cx = 0,
    cy = 0,
    tx = 0,
    ty = 0,
    mx = 0,
    my = 0,
    tmx = 0,
    tmy = 0
  var running = false,
    placed = false
  if (fine) {
    cur = document.createElement("div")
    cur.className = "cursor"
    fx.appendChild(cur)
    root.classList.add("no-cursor")
    document.addEventListener("pointerover", function (e) {
      cur.classList.toggle("hot", !!(e.target.closest && e.target.closest("a, button")))
    })
    document.documentElement.addEventListener("pointerleave", function () {
      cur.classList.remove("on")
    })
  }
  function tick() {
    cx += (tx - cx) * 0.22
    cy += (ty - cy) * 0.22
    mx += (tmx - mx) * 0.06
    my += (tmy - my) * 0.06
    root.style.setProperty("--mx", mx.toFixed(3))
    root.style.setProperty("--my", my.toFixed(3))
    if (cur) cur.style.transform = "translate3d(" + cx + "px," + cy + "px,0)"
    if (Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(tmx - mx) + Math.abs(tmy - my) > 0.002) {
      requestAnimationFrame(tick)
    } else {
      running = false
    }
  }
  function aim(p) {
    tx = p.clientX
    ty = p.clientY
    tmx = (tx / window.innerWidth - 0.5) * 2
    tmy = (ty / window.innerHeight - 0.5) * 2
    if (!placed) {
      cx = tx
      cy = ty
      placed = true
    }
    if (cur) cur.classList.add("on")
    if (!running) {
      running = true
      requestAnimationFrame(tick)
    }
  }
  window.addEventListener(
    "pointerdown",
    function (e) {
      aim(e)
      for (var i = 0; i < 9; i++) pip(e.clientX, e.clientY, 10 + Math.random() * 12, 80, 650)
    },
    { passive: true }
  )
  window.addEventListener(
    "pointermove",
    function (e) {
      aim(e)
      if (e.pointerType === "mouse") trail(e.clientX, e.clientY)
    },
    { passive: true }
  )
  window.addEventListener(
    "touchmove",
    function (e) {
      var t = e.touches[0]
      if (!t) return
      aim(t)
      trail(t.clientX, t.clientY)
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
})
