// Singleton Web Audio engine — all sounds synthesized, no external files.
// AudioContext is created only on first user gesture (autoplay policy).

let ctx = null
let masterGain = null
let droneNodes = null

function getCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(0.6, ctx.currentTime)
    masterGain.connect(ctx.destination)
  }
  if (ctx.state === "suspended") ctx.resume()
  return ctx
}

function setMasterVolume(value, fadeSeconds = 1.5) {
  if (!masterGain) return
  masterGain.gain.linearRampToValueAtTime(value, ctx.currentTime + fadeSeconds)
}

// ── Ambient drone ──────────────────────────────────────────────────────────

export function playAmbientDrone() {
  const c = getCtx()
  if (droneNodes) return // already playing

  const lfo = c.createOscillator()
  lfo.type = "sine"
  lfo.frequency.value = 0.04
  const lfoGain = c.createGain()
  lfoGain.gain.value = 180
  lfo.connect(lfoGain)

  const filter = c.createBiquadFilter()
  filter.type = "lowpass"
  filter.frequency.value = 420
  filter.Q.value = 0.8
  lfoGain.connect(filter.frequency)

  const defs = [
    { freq: 55,  type: "sine",     vol: 0.28 },
    { freq: 55.4,type: "sine",     vol: 0.20 },
    { freq: 110, type: "triangle", vol: 0.10 },
  ]

  const oscs = defs.map(({ freq, type, vol }) => {
    const osc = c.createOscillator()
    osc.type = type
    osc.frequency.value = freq
    const g = c.createGain()
    g.gain.setValueAtTime(0, c.currentTime)
    g.gain.linearRampToValueAtTime(vol, c.currentTime + 3.5)
    osc.connect(g)
    g.connect(filter)
    osc.start()
    return { osc, g }
  })

  filter.connect(masterGain)
  lfo.start()
  droneNodes = { oscs, filter, lfo, lfoGain }
}

export function stopAmbientDrone() {
  if (!droneNodes || !ctx) return
  const { oscs, filter, lfo, lfoGain } = droneNodes
  const t = ctx.currentTime
  oscs.forEach(({ g, osc }) => {
    g.gain.linearRampToValueAtTime(0, t + 2.5)
    osc.stop(t + 2.6)
  })
  lfo.stop(t + 2.6)
  setTimeout(() => {
    try { filter.disconnect() } catch (_) {}
    try { lfoGain.disconnect() } catch (_) {}
  }, 2800)
  droneNodes = null
}

// ── Start chime ────────────────────────────────────────────────────────────

export function playStartChime() {
  const c = getCtx()
  const osc = c.createOscillator()
  osc.type = "sine"
  osc.frequency.setValueAtTime(660, c.currentTime)
  osc.frequency.exponentialRampToValueAtTime(880, c.currentTime + 0.15)

  const g = c.createGain()
  g.gain.setValueAtTime(0, c.currentTime)
  g.gain.linearRampToValueAtTime(0.18, c.currentTime + 0.02)
  g.gain.linearRampToValueAtTime(0.12, c.currentTime + 0.18)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.7)

  osc.connect(g)
  g.connect(masterGain)
  osc.start(c.currentTime)
  osc.stop(c.currentTime + 0.75)
}

// ── Complete chime ─────────────────────────────────────────────────────────

export function playCompleteChime() {
  const c = getCtx()
  const pairs = [
    { freq: 220, delay: 0 },
    { freq: 330, delay: 0.06 },
  ]
  pairs.forEach(({ freq, delay }) => {
    const osc = c.createOscillator()
    osc.type = "sine"
    osc.frequency.value = freq
    const g = c.createGain()
    const t = c.currentTime + delay
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.22, t + 0.03)
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.2)
    osc.connect(g)
    g.connect(masterGain)
    osc.start(t)
    osc.stop(t + 1.3)
  })
}

// ── Task tick ──────────────────────────────────────────────────────────────

export function playTaskTick() {
  const c = getCtx()
  const osc = c.createOscillator()
  osc.type = "sine"
  osc.frequency.value = 520

  const g = c.createGain()
  g.gain.setValueAtTime(0, c.currentTime)
  g.gain.linearRampToValueAtTime(0.08, c.currentTime + 0.005)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.04)

  osc.connect(g)
  g.connect(masterGain)
  osc.start(c.currentTime)
  osc.stop(c.currentTime + 0.05)
}

export function init() {
  getCtx()
}
