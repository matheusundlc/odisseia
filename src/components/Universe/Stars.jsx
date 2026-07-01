import { useEffect, useRef } from "react"
import styles from "./Stars.module.css"

// ─── Color constants — bronze-warm palette ────────────────────────────────────
// Stars in ODISSEIA are bronze-warm, matching the design system palette.
// The gradient reads: blazing near-white nucleus → warm amber → ODISSEIA bronze → void.
// Every variant below stays inside the bronze/copper/amber/gold family by design —
// ODISSEIA has one accent hue. There is no cold blue-white variant anymore.

const BRONZE_CORE  = [255, 248, 230]   // near-white hot nucleus
const BRONZE_INNER = [228, 185, 125]   // warm amber corona
const BRONZE_OUTER = [190, 135, 80]    // ODISSEIA bronze (#C89B63 family) outer halo

// Type C color variants — stellar character within the bronze family only
const CHAMPAGNE_CORE  = [255, 250, 236]   // palest, hottest-reading variant — warm, not cold
const CHAMPAGNE_INNER = [241, 222, 182]
const CHAMPAGNE_OUTER = [206, 176, 122]

const AMBER_CORE   = [255, 232, 168]   // K-type — amber nucleus
const AMBER_INNER  = [220, 175, 95]
const AMBER_OUTER  = [185, 130, 60]

const COPPER_CORE  = [255, 214, 168]   // deep, saturated copper-orange
const COPPER_INNER = [215, 150, 88]
const COPPER_OUTER = [150, 90, 46]

// ─── Parallax depths ─────────────────────────────────────────────────────────
const PARALLAX = {
  ultraDistant: { x: 0.004, y: 0.003 },
  typeA:        { x: 0.012, y: 0.008 },
  typeB:        { x: 0.08,  y: 0.06  },
  typeC:        { x: 0.26,  y: 0.22  },
  typeD:        { x: 0.50,  y: 0.44  },
}

const PI2 = Math.PI * 2

// ─── Smooth star gradient — single gradient, 9-stop exponential falloff ──────
// Approximates a Gaussian intensity profile (physically accurate for a point
// source of light seen through a diffracting aperture). More stops = smaller
// visible steps between brightness bands = imperceptibly smooth propagation.
//
// The three color zones blend continuously:
//   core  → near-white nucleus (stops 0–0.05)
//   inner → warm amber corona  (stops 0.05–0.22)
//   outer → ODISSEIA bronze    (stops 0.22–1.00 fading to zero)
//
// Stop alpha values follow ~e^(-5r²) shape: 0.95 → 0.86 → 0.68 → 0.46
//   → 0.26 → 0.13 → 0.05 → 0.016 → 0.

const drawStarGrad = (ctx, x, y, r, alpha, core, inner, outer) => {
  const a = Math.min(1, Math.max(0, alpha))
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  // Nucleus — hard bright point
  g.addColorStop(0.00, `rgba(${core[0]},${core[1]},${core[2]},${(0.95 * a).toFixed(3)})`)
  // Inner corona — warm amber begins blending
  g.addColorStop(0.05, `rgba(${core[0]},${core[1]},${core[2]},${(0.86 * a).toFixed(3)})`)
  g.addColorStop(0.12, `rgba(${inner[0]},${inner[1]},${inner[2]},${(0.68 * a).toFixed(3)})`)
  g.addColorStop(0.22, `rgba(${inner[0]},${inner[1]},${inner[2]},${(0.46 * a).toFixed(3)})`)
  // Bronze mid-glow — light propagates into surrounding space
  g.addColorStop(0.36, `rgba(${outer[0]},${outer[1]},${outer[2]},${(0.26 * a).toFixed(3)})`)
  g.addColorStop(0.52, `rgba(${outer[0]},${outer[1]},${outer[2]},${(0.13 * a).toFixed(3)})`)
  // Outer halo — deep bronze fading imperceptibly
  g.addColorStop(0.70, `rgba(${outer[0]},${outer[1]},${outer[2]},${(0.050 * a).toFixed(3)})`)
  g.addColorStop(0.87, `rgba(${outer[0]},${outer[1]},${outer[2]},${(0.016 * a).toFixed(3)})`)
  g.addColorStop(1.00, `rgba(${outer[0]},${outer[1]},${outer[2]},0)`)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r, 0, PI2)
  ctx.fill()
}

// ─── Diffraction spikes ───────────────────────────────────────────────────────
// Real point sources of light seen through an optical instrument produce thin
// crossed spikes (diffraction through the aperture). Reserved for the rarest,
// brightest stars (Type C/D) — restrained, instrument-like, never decorative.
// Each spike is a linear gradient fading from the nucleus to nothing, so it
// reads as light propagating outward, not a drawn line.
const drawSpikes = (ctx, x, y, r, alpha, lenMultiplier, color) => {
  if (alpha <= 0.002) return
  const len = r * lenMultiplier
  const [cr, cg, cb] = color
  ctx.save()
  ctx.lineWidth = Math.max(0.4, r * 0.045)
  const axes = [[0, -1], [0, 1], [-1, 0], [1, 0]]
  for (const [dx, dy] of axes) {
    const gx = x + dx * len
    const gy = y + dy * len
    const grad = ctx.createLinearGradient(x, y, gx, gy)
    grad.addColorStop(0, `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`)
    grad.addColorStop(1, `rgba(${cr},${cg},${cb},0)`)
    ctx.strokeStyle = grad
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(gx, gy)
    ctx.stroke()
  }
  ctx.restore()
}

// Dual-sine twinkle — two incoherent frequencies → organic, non-periodic variation.
// Amplitude kept modest (±0.20 total) so faster cycles read as a subtle shimmer,
// not a flicker. The base of 0.65 keeps every star visibly present even at trough.
const twinkleOf = (s, time) => {
  const t1 = Math.sin(time * s.twinkleSpeed + s.phase)
  const t2 = Math.sin(time * s.twinkleSpeed * 0.41 + s.phase * 1.7)
  return Math.max(0.22, 0.65 + t1 * 0.13 + t2 * 0.07)
}

// ─── Layer generation ─────────────────────────────────────────────────────────

function createLayers(width, height) {
  // Density nodes — bias brighter stars toward cluster centers.
  // Creates the natural "the sky is not uniform" feel.
  const nodes = Array.from({ length: 3 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: (Math.random() * 0.22 + 0.14) * Math.min(width, height),
  }))
  const densityAt = (x, y) => {
    let d = 0
    for (const n of nodes) d = Math.max(d, Math.max(0, 1 - Math.hypot(x - n.x, y - n.y) / n.r))
    return d
  }

  // Ultra-distant — sub-pixel unresolvable background.
  // Single arc per particle. Near-zero parallax.
  // Subtle ±15% alpha variation (4–10s cycles) adds texture without highlighting
  // individual particles — the layer reads as a living background field, not dots.
  const ultraDistant = Array.from({ length: 220 }, () => ({
    x:            Math.random() * width,
    y:            Math.random() * height,
    radius:       Math.random() * 0.14 + 0.04,
    alpha:        Math.random() * 0.028 + 0.008,
    twinkleSpeed: Math.random() * 0.00094 + 0.00063,
    phase:        Math.random() * PI2,
  }))

  // ── Type A (90%) — tiny bronze points with micro-glow ─────────────────────
  // glowRadius 2–4.5px: at this size the gradient's r=0 center reads as
  // a sub-pixel or single-pixel bright point. The glow is micro-scale,
  // just enough to say "this is a star, not a dust particle."
  const typeA = Array.from({ length: 400 }, () => {
    const x = Math.random() * width
    const y = Math.random() * height
    const d = densityAt(x, y)
    return {
      x, y,
      glowRadius:   Math.random() * 2.5 + 2.0,
      baseAlpha:    (Math.random() * 0.38 + 0.28) * (0.22 + d * 0.78),
      twinkleSpeed: Math.random() * 0.00140 + 0.00070,  // cycle ~3–9s
      phase:        Math.random() * PI2,
    }
  })

  // ── Type B (8%) — clearly luminous, bronze-amber presence ─────────────────
  const typeB = Array.from({ length: 36 }, () => {
    const x = Math.random() * width
    const y = Math.random() * height
    const d = densityAt(x, y)
    return {
      x, y,
      glowRadius:   Math.random() * 4.0 + 5.0,
      baseAlpha:    (Math.random() * 0.30 + 0.45) * (0.30 + d * 0.70),
      twinkleSpeed: Math.random() * 0.00130 + 0.00079,  // cycle ~3–8s
      phase:        Math.random() * PI2,
    }
  })

  // ── Type C (1%) — distinct stellar character, bronze-family variety only ──
  // Weighted toward bronze/amber (the project's identity), champagne and
  // copper appear as rarer accents — no hue ever leaves the warm family.
  const TYPE_C_PALETTE = [
    { core: CHAMPAGNE_CORE, inner: CHAMPAGNE_INNER, outer: CHAMPAGNE_OUTER },
    { core: BRONZE_CORE,    inner: BRONZE_INNER,    outer: BRONZE_OUTER    },
    { core: BRONZE_CORE,    inner: BRONZE_INNER,    outer: BRONZE_OUTER    },
    { core: AMBER_CORE,     inner: AMBER_INNER,     outer: AMBER_OUTER     },
    { core: AMBER_CORE,     inner: AMBER_INNER,     outer: AMBER_OUTER     },
    { core: COPPER_CORE,    inner: COPPER_INNER,    outer: COPPER_OUTER    },
  ]
  const typeC = Array.from({ length: 5 }, () => {
    const colors = TYPE_C_PALETTE[Math.floor(Math.random() * TYPE_C_PALETTE.length)]
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      glowRadius:   Math.random() * 8.0 + 10.0,
      baseAlpha:    Math.random() * 0.25 + 0.65,
      twinkleSpeed: Math.random() * 0.00052 + 0.00052,  // cycle ~6–12s (serene named stars)
      phase:        Math.random() * PI2,
      ...colors,
    }
  })

  // ── Type D (0.2%) — single anchor star. Maximum presence, always dominant. ─
  const typeD = [{
    x:            width  * 0.20 + Math.random() * width  * 0.60,
    y:            height * 0.10 + Math.random() * height * 0.55,
    glowRadius:   Math.random() * 10 + 24,
    baseAlpha:    1.0,
    twinkleSpeed: 0.00008,
    phase:        Math.random() * PI2,
    core:  BRONZE_CORE,
    inner: BRONZE_INNER,
    outer: BRONZE_OUTER,
  }]

  // Constellation lines — connect Type C + D anchors to nearest neighbor
  const anchors = [...typeC, ...typeD]
  const pairs = new Set()
  const lines = []
  anchors.forEach((star, i) => {
    const maxRange = Math.min(width, height) * 0.45
    let nearestIdx = -1, nearestDist = maxRange
    anchors.forEach((other, j) => {
      if (i === j) return
      const d = Math.hypot(star.x - other.x, star.y - other.y)
      if (d < nearestDist) { nearestDist = d; nearestIdx = j }
    })
    if (nearestIdx === -1) return
    const key = [Math.min(i, nearestIdx), Math.max(i, nearestIdx)].join("-")
    if (!pairs.has(key)) { pairs.add(key); lines.push({ a: i, b: nearestIdx }) }
  })

  return { ultraDistant, typeA, typeB, typeC, typeD, anchors, lines }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Stars() {
  const canvasRef   = useRef(null)
  const pointerRef  = useRef({ x: 0.5, y: 0.5 })
  const smoothRef   = useRef({ x: 0, y: 0 })
  const sizeRef     = useRef({ w: window.innerWidth, h: window.innerHeight })
  const vignetteRef = useRef(null)
  const fogRef      = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    let raf = 0
    let layers = { ultraDistant: [], typeA: [], typeB: [], typeC: [], typeD: [], anchors: [], lines: [] }
    const startTime = performance.now()

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const w = window.innerWidth
      const h = window.innerHeight
      sizeRef.current = { w, h }
      canvas.width  = w * dpr
      canvas.height = h * dpr
      canvas.style.width  = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      layers = createLayers(w, h)

      // Vignette — observation-window edge darkening
      const vg = ctx.createRadialGradient(w/2, h/2, Math.min(w,h)*0.24, w/2, h/2, Math.max(w,h)*0.90)
      vg.addColorStop(0, "rgba(0,0,0,0)")
      vg.addColorStop(1, "rgba(0,0,0,0.68)")
      vignetteRef.current = vg

      // ── Galactic structure + directional light ─────────────────────────────
      // Five gradients, all static (zero parallax).
      // Stillness vs. moving stars = perceptual cue for infinite spatial depth.
      // Slightly deepened void / trimmed fog ceiling vs. the original pass —
      // more dynamic range between "empty" and "lit" reads more photographic.

      const g1 = ctx.createRadialGradient(w*0.30, h*0.26, 0, w*0.30, h*0.26, w*0.60)
      g1.addColorStop(0,   "rgba(242,233,221,0.027)")
      g1.addColorStop(0.4, "rgba(242,233,221,0.010)")
      g1.addColorStop(1,   "rgba(0,0,0,0)")

      const g2 = ctx.createRadialGradient(w*0.76, h*0.18, 0, w*0.76, h*0.18, w*0.38)
      g2.addColorStop(0,   "rgba(242,233,221,0.022)")
      g2.addColorStop(0.6, "rgba(242,233,221,0.007)")
      g2.addColorStop(1,   "rgba(0,0,0,0)")

      // Dust void — darker region makes adjacent luminous areas feel brighter
      const g3 = ctx.createRadialGradient(w*0.14, h*0.68, 0, w*0.14, h*0.68, w*0.32)
      g3.addColorStop(0,   "rgba(3,4,5,0.085)")
      g3.addColorStop(1,   "rgba(0,0,0,0)")

      // Light river — diagonal linear band, simulates galactic plane directionality
      const g4 = ctx.createLinearGradient(w*0.02, h*0.12, w*0.88, h*0.68)
      g4.addColorStop(0,    "rgba(242,233,221,0)")
      g4.addColorStop(0.20, "rgba(242,233,221,0.016)")
      g4.addColorStop(0.50, "rgba(242,233,221,0.026)")
      g4.addColorStop(0.80, "rgba(242,233,221,0.016)")
      g4.addColorStop(1,    "rgba(242,233,221,0)")

      // Energy focal point — tight warm zone suggests stellar nursery
      const g5 = ctx.createRadialGradient(w*0.56, h*0.36, 0, w*0.56, h*0.36, w*0.16)
      g5.addColorStop(0,   "rgba(255,248,235,0.028)")
      g5.addColorStop(0.5, "rgba(255,248,235,0.008)")
      g5.addColorStop(1,   "rgba(0,0,0,0)")

      fogRef.current = [g1, g2, g3, g4, g5]
    }

    const onPointerMove = (e) => {
      const { w, h } = sizeRef.current
      pointerRef.current = { x: e.clientX / w, y: e.clientY / h }
    }

    const draw = (time) => {
      const { w, h } = sizeRef.current
      ctx.clearRect(0, 0, w, h)

      // Smooth pointer interpolation for parallax
      const tx = (pointerRef.current.x - 0.5) * 100
      const ty = (pointerRef.current.y - 0.5) * 80
      smoothRef.current.x += (tx - smoothRef.current.x) * 0.04
      smoothRef.current.y += (ty - smoothRef.current.y) * 0.04

      // Autonomous drift — the ship is always moving, even with no pointer
      // input (and on touch devices, where hover parallax never fires).
      // Two incoherent slow periods (minutes-scale) keep it from ever
      // reading as a loop.
      const elapsedAuto = (time - startTime) / 1000
      const autoX = Math.sin(elapsedAuto / 240) * 16
      const autoY = Math.cos(elapsedAuto / 340) * 11

      const px = smoothRef.current.x + autoX
      const py = smoothRef.current.y + autoY

      // Galactic structure — static, infinite depth
      if (fogRef.current) {
        for (const g of fogRef.current) {
          ctx.fillStyle = g
          ctx.fillRect(0, 0, w, h)
        }
      }

      // Ultra-distant — sub-pixel warm bronze particles, single arc (no gradient overhead).
      // ±15% alpha shimmer gives the background field subtle life without highlighting
      // individual particles. Single-sin (no overhead) is enough at this scale.
      const udm = PARALLAX.ultraDistant
      for (const s of layers.ultraDistant) {
        const udAlpha = s.alpha * (0.85 + 0.15 * Math.sin(time * s.twinkleSpeed + s.phase))
        ctx.beginPath()
        ctx.arc(s.x + px * udm.x, s.y + py * udm.y, s.radius, 0, PI2)
        ctx.fillStyle = `rgba(242,233,221,${udAlpha.toFixed(3)})`
        ctx.fill()
      }

      // Type A — bronze micro-stars, smooth gradient propagation
      const mA = PARALLAX.typeA
      for (const s of layers.typeA) {
        drawStarGrad(
          ctx,
          s.x + px * mA.x, s.y + py * mA.y,
          s.glowRadius, s.baseAlpha * twinkleOf(s, time),
          BRONZE_CORE, BRONZE_INNER, BRONZE_OUTER
        )
      }

      // Type B — brighter bronze stars
      const mB = PARALLAX.typeB
      for (const s of layers.typeB) {
        drawStarGrad(
          ctx,
          s.x + px * mB.x, s.y + py * mB.y,
          s.glowRadius, s.baseAlpha * twinkleOf(s, time),
          BRONZE_CORE, BRONZE_INNER, BRONZE_OUTER
        )
      }

      // Type C — distinct bronze-family stars (champagne, bronze, amber, copper)
      const mC = PARALLAX.typeC
      for (const s of layers.typeC) {
        const tw = twinkleOf(s, time)
        const cx = s.x + px * mC.x
        const cy = s.y + py * mC.y
        drawStarGrad(ctx, cx, cy, s.glowRadius, s.baseAlpha * tw, s.core, s.inner, s.outer)
        // Faint diffraction spikes — instrumentation detail, not decoration.
        drawSpikes(ctx, cx, cy, s.glowRadius, s.baseAlpha * tw * 0.05, 3.2, s.core)
      }

      // Constellation lines — bronze-toned, slow fade-in, gentle breathing
      const elapsed   = (time - startTime) / 1000
      const fadeIn    = Math.min(1, elapsed / 10)
      const breath    = 0.5 + Math.sin(elapsed / 28) * 0.5
      const lineAlpha = fadeIn * (0.020 + breath * 0.013)
      if (lineAlpha > 0.001) {
        ctx.save()
        ctx.globalAlpha = lineAlpha
        ctx.strokeStyle = "rgba(200,155,99,1)"
        ctx.lineWidth = 0.4
        const cm = PARALLAX.typeC
        for (const { a, b } of layers.lines) {
          const sa = layers.anchors[a]
          const sb = layers.anchors[b]
          ctx.beginPath()
          ctx.moveTo(sa.x + px * cm.x, sa.y + py * cm.y)
          ctx.lineTo(sb.x + px * cm.x, sb.y + py * cm.y)
          ctx.stroke()
        }
        ctx.restore()
      }

      // Type D — anchor star, nearly always at full brightness
      const mD = PARALLAX.typeD
      for (const s of layers.typeD) {
        const tw = twinkleOf(s, time)
        const dx = s.x + px * mD.x
        const dy = s.y + py * mD.y
        const dAlpha = s.baseAlpha * (0.85 + tw * 0.15)
        drawStarGrad(ctx, dx, dy, s.glowRadius, dAlpha, s.core, s.inner, s.outer)
        // The anchor star is the one place a visible diffraction cross is earned.
        drawSpikes(ctx, dx, dy, s.glowRadius, dAlpha * 0.10, 4.2, s.core)
      }

      // Vignette — always drawn last
      if (vignetteRef.current) {
        ctx.fillStyle = vignetteRef.current
        ctx.fillRect(0, 0, w, h)
      }

      raf = window.requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener("resize", resize)
    window.addEventListener("pointermove", onPointerMove)
    raf = window.requestAnimationFrame(draw)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onPointerMove)
    }
  }, [])

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
}
