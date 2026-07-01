# ODISSEIA CHANGELOG

## Sprint 6.6 — Autonomous Sky Drift

### Problem

The star parallax in `Stars.jsx` was driven entirely by `pointermove`. With the pointer still, every layer froze — breaking the illusion that the ship is always in motion. On touch devices the problem was worse: `pointermove` barely fires outside an active drag, so the sky was essentially static on mobile.

### Changes

**`src/components/Universe/Stars.jsx`**
* Inside `draw(time)`, immediately after the smooth-pointer interpolation block, added two time-based offsets using incoherent sine/cosine periods (240 s and 340 s) with ±16 px / ±11 px amplitude.
* These are summed into `px`/`py` before any layer draws, so the effect propagates to all layers — ultra-distant dust, Type A/B/C/D stars, constellation lines — at their existing parallax multipliers, without touching any other code.
* No second `requestAnimationFrame` loop; lives entirely inside the existing `draw()` call.
* Periods are long enough (~4–6 min cycles) that the drift reads subliminally — the sky never feels fully static, but the motion is never consciously perceived as an animation.

### Rationale

The autonomous drift reinforces the core metaphor: the astronaut is always traveling. A completely still sky contradicts the premise the moment the user stops moving the pointer or picks up a phone.

## Sprint 6.5 — Card Surface Hierarchy

### Problem

All content cards across Dashboard, Tasks, Agenda and Pomodoro used `--surface` (rgba(3, 4, 5, 0.55)) — the exact same RGB as the void background (`--bg: #030405`), differentiated only by opacity. Against a dark region of sky, a card at 0.55 opacity nearly disappears. Against a lighter region it would shift its apparent tone. Cards had no stable presence; they read more as "the sky, dimmed slightly" than as a solid surface. Worse, there was no visual hierarchy between actionable panels and read-only stat cards — everything looked identical regardless of its role.

### Changes

**`src/styles/odisseia.css`**
* `--surface-elevated` raised from 0.60 → **0.75**. This token now defines the "primary card" tier — solid enough to read legibly against both dark voids and lighter nebula regions, without reaching the 0.82 opacity of the always-visible navigation sidebar.

**`src/styles/cards.css`**
* `.card` background: `var(--surface)` (0.55) → `var(--surface-elevated)` (0.75).
* `.card` border: `var(--border)` (0.10) → `var(--border-strong)` (0.16) — the stronger border reinforces the card as a deliberate surface.
* `.card:hover` border: raised to `rgba(255,255,255,0.22)` — one step above the new resting state.

**`src/pages/Dashboard.module.css`**
* `.bottomCard` (A Fazer Hoje / Agenda Semanal / Histórico de Foco — read-only snapshots) explicitly overrides to `background: var(--surface)` + `border-color: var(--border)`. These cards are passive; they should read as less important than the navigable panel row above them.

**`src/pages/Tasks.module.css`**
* `.statCard` (Pendentes / Concluídas / Total counters — purely informational) explicitly overrides to `background: var(--surface-subtle)` (0.44) + `border-color: var(--border)`. Visually subordinate to the main task list card.

**`src/pages/Agenda.module.css`**
* `.dayCard` (interactive — the user adds sessions to these): background → `var(--surface-elevated)`, border → `var(--border-strong)`. These are the primary interactive units of the Agenda page and deserve full presence.
* `.dayCard.today` unchanged — still uses `--border-accent` + `rgba(200,155,99,0.08)` background as the special indicator for the current day.

### Opacity Hierarchy After This Sprint

| Tier | Token | Opacity | Use |
|---|---|---|---|
| Passive | `--surface-subtle` | 0.44 | Stat chips — informational only |
| Secondary | `--surface` | 0.55 | Read-only snapshot cards |
| Primary | `--surface-elevated` | 0.75 | Interactive / navigable cards |
| Nav | `--surface-nav` | 0.82 | Sidebar — always-visible panels |

### Updated Docs
* `docs/design/DESIGN_SYSTEM.md` — "Dark Glass (Cards)" section rewritten with three-tier table and rationale.
* `docs/design/COMPONENT_RULES.md` — Cards section rewritten with per-tier specs and hierarchy table.

---

## Sprint 6.4 — Star Twinkling

### Philosophy

The procedural sky was visually alive at the structural level (parallax, nebula drift, autonomous motion) but temporally static at the individual star level — twinkle cycles of 30–200 seconds read as slow breathing, not as light scintillation. This pass accelerates all twinkling into the range where the human eye reads it as a real sky: a few seconds per cycle, barely perceptible in amplitude, no two stars synchronized.

### Changes — `src/components/Universe/Stars.jsx`

* **`twinkleOf` amplitude reduced**: coefficients `t1 * 0.22 + t2 * 0.13` → `t1 * 0.13 + t2 * 0.07`. Total amplitude ±0.20 (was ±0.35). Faster cycles at lower amplitude = subtle shimmer, not flicker.
* **Type A** `twinkleSpeed`: `random()*0.00010 + 0.00003` → `random()*0.00140 + 0.00070`. Cycle now ~3–9s per star (was ~48–209s).
* **Type B** `twinkleSpeed`: `random()*0.0006 + 0.0002` → `random()*0.00130 + 0.00079`. Cycle now ~3–8s per star (was ~8–31s).
* **Type C** `twinkleSpeed`: `random()*0.0004 + 0.0001` → `random()*0.00052 + 0.00052`. Cycle now ~6–12s per star (was ~12–63s) — named stars keep a slightly more serene character.
* **Type D** unchanged — still `twinkleSpeed: 0.00008` (cycle ~79s), `dAlpha = baseAlpha * (0.85 + tw * 0.15)`. The anchor star must remain almost always dominant.
* **`ultraDistant` layer** (220 particles, was fully static): each particle now has a randomized `twinkleSpeed` (cycle ~4–10s) and `phase`. In the draw loop, alpha is multiplied by `0.85 + 0.15 * sin(time * speed + phase)` — ±15% variation. Single-sin (not dual-sine) to keep per-particle cost minimal on 220 draws per frame. The layer reads as a living background field rather than a painted texture.

---

## Sprint 6.3 — Ambient Audio System

### Philosophy

Optional ambient audio synthesized entirely in code via the Web Audio API — no external files. Default off. A low-frequency drone gives the universe a physical presence; targeted chimes confirm important moments (session start, session complete, task done) without being intrusive. The toggle is the only new persistent UI element.

### New — `src/lib/audioEngine.js`

* Singleton audio engine. `AudioContext` is created only on the first user gesture (browser autoplay policy). All sounds synthesized: 2-3 detuned sine/triangle oscillators through a lowpass filter with slow LFO modulation for the drone; ADSR gain envelopes for chimes; 40ms pulse for task tick. No external files.
* Exports: `init()`, `playAmbientDrone()`, `stopAmbientDrone()`, `playStartChime()`, `playCompleteChime()`, `playTaskTick()`.

### New — `src/hooks/useAudioPreference.js`

* Thin hook wrapping `localStorage` key `odisseia-audio-enabled` (default `false`). Exposes `{ enabled, toggle }`. On enable: calls `init()` + `playAmbientDrone()` with 3.5s fade-in. On disable: 2.5s fade-out then node cleanup.

### New — `src/components/AudioToggle.jsx` + `AudioToggle.module.css`

* Fixed button at `top: 1.4rem; right: 5.5rem` — immediately to the left of `LanguageSwitcher`. Same visual token set (`--surface-subtle`, `--border`, `--text-secondary`, `--radius-sm`). Inline SVG speaker/mute icons (no external asset).
* Mounted once in `App.jsx` outside the route tree, alongside `UniverseBackground`.

### Updated — `src/pages/Pomodoro.jsx`

* `handleStart` plays `playStartChime()` if audio is enabled.
* Completion `useEffect` plays `playCompleteChime()` when `justCompleted` is true and audio is enabled.

### Updated — `src/pages/Tasks.jsx`

* Checkbox `onChange` calls `playTaskTick()` only when marking a task DONE (not undone) and audio is enabled.

---

## Sprint 6.2 — Bronze Unification & Photographic Texture

### Philosophy

The universe had two unresolved issues: the nebula used a cold violet/magenta/teal/blue palette that conflicts with ODISSEIA's single-accent bronze identity, and the whole sky read as smooth and rendered rather than photographed. This pass unifies every celestial color inside the bronze/copper/amber/gold family and adds the texture cues (organic edges, diffraction spikes, film grain, autonomous drift) that separate a procedural sky from astrophotography — without adding a second canvas, a second rAF loop, or any color outside the bronze family.

### Nebula — full bronze recolor (`Nebula.jsx`, `Nebula.module.css`)

* Removed every cold hue from the nebula: violet, magenta, teal and blue orbs are gone. All 10 orbs now live inside the bronze/copper/amber/gold family — variation comes from value and saturation, never hue.
* Tier 2 clouds (`orbOne`–`orbFive`) changed from a single circular `radial-gradient` to three stacked, off-center gradients per orb (bright knot + mid-tone body + ambient wash) — internal structure instead of one flat blob.
* Tier 2 clouds are now elliptical (unequal width/height) instead of perfect circles, and their edges are distorted by a new SVG `feTurbulence` + `feDisplacementMap` filter (`#nebulaTurbulence`, defined inline in `Nebula.jsx`) — organic, non-circular silhouettes instead of visibly blurred CSS shapes.
* Drift keyframes now scale `X`/`Y` asymmetrically (e.g. `scale(1.07, 0.96)`) instead of uniformly — clouds breathe unevenly, which reads as gas shifting rather than a sticker scaling up.
* The whole `.aurora` layer now drifts with a small multiplier of the universe's existing pointer/auto parallax, via two CSS custom properties (`--ux`, `--uy`) written once per frame by `Stars.jsx` — the nebula no longer feels pinned to the screen while everything else moves.

### Stars — bronze-only Type C, diffraction spikes, autonomous drift (`Stars.jsx`)

* Removed the cold blue-white (`COLD_*`) Type C variant — replaced with `CHAMPAGNE_*` (the palest, "hottest"-reading variant, still warm) and added a `COPPER_*` variant. Type C now picks from champagne/bronze/amber/copper only, weighted toward bronze/amber.
* Added `drawSpikes()` — thin four-point diffraction spikes (linear-gradient strokes fading from nucleus to nothing) on Type C and the Type D anchor star only. Restrained: alpha is a small fraction of the star's own brightness, length is proportional to the star's glow radius. Reads as an optical instrument artifact, not a decoration.
* Added autonomous drift: a slow, two-period sine/cosine offset (minutes-scale) is added to the parallax position every frame, independent of pointer movement — the sky now stays in slow motion on idle desktops and on touch devices, where `pointermove` parallax rarely fires.
* Deepened the `g3` dust-void gradient (`0.060` → `0.085`) and trimmed the `g1`/`g2` fog ceilings slightly — more dynamic range between "empty" and "lit" regions, closer to the contrast of an actual long-exposure photograph.
* `Stars.jsx` now writes `--ux` / `--uy` custom properties to `document.documentElement` once per frame so other universe layers (Nebula) can read the same parallax value without a second loop.

### New — static photographic grain (`Grain.jsx`, `Grain.module.css`)

* New universe layer: a fixed, full-viewport `feTurbulence`-only SVG filter applied to an empty div, `mix-blend-mode: overlay` at `opacity: 0.035`. Zero JavaScript, zero per-frame cost — it paints once and never repaints outside of a resize, since nothing about it animates.
* Mounted in `UniverseBackground.jsx` between `Nebula` and `ShootingStar`. Sits below all routed page content (DOM-order stacking, no z-index above 1), so the interface itself stays clean — only the universe window gets the photographic texture.

### Updated — `UniverseBackground.jsx`

* Layer-order comment block rewritten to document the new `Grain` layer and the `--ux`/`--uy` custom-property hand-off between `Stars.jsx` and `Nebula.jsx`.

## Sprint 6.1 — Cosmic Atmosphere

### Philosophy

Sprint 6 added **depth stratification**. Sprint 6.1 adds **luminosity, color, and sharpness**. The universe now has visible nebulae with structure, stars with real photographic character (sharp nucleus + diffraction halo), directional light that suggests a galactic plane, and focal energy points that attract the eye. The result is a universe that feels inhabited and illuminated, not just dark with dots.

### Core principle: layer-based glow, never blur

The previous star rendering used single low-alpha circles — perceptually soft and undifferentiated. Real star photographs show a sharp, saturated core surrounded by a diffraction halo. To replicate this without `ctx.filter = "blur()"` (which is expensive and affects surrounding pixels): draw two or more concentric circles per star, with the outer circles at larger radius and lower alpha, and the inner core at small radius and high alpha. The result is a crisp point of light with a natural soft halo — at zero filter cost.

### Star system — 4 types (Stars.jsx)

The previous 4-layer system (dust/tiny/medium/bright) is replaced by a type-based system modeled after stellar classification:

**Type A (400 stars, 90%)** — Small, white, sharp. The grain of the starfield.
- Core: 0.30–0.50px at 50–85% alpha
- Glow: 1.0–1.8px at 4–14% alpha
- Twinkle: fast, organic (dual-sine with incoherent frequencies)
- Colors: warm white or cold white (85%/15%)
- Parallax: 0.012x (barely perceptible — near-background depth)

**Type B (36 stars, 8%)** — Medium, visible glow, color temperature variety.
- Core: 0.65–0.95px + mid glow 2.5–4.5px + outer ring 5.5–7.5px
- Colors: warm white, cold white, or soft gold
- Parallax: 0.08x

**Type C (5 stars, 1%)** — Large, colored glow. "Named" stars with stellar character.
- Core: white (always pure for sharpness) + mid colored ring + outer diffuse
- Colors: cold blue-white `[220,232,255]`, amber `[255,210,140]`, pure white
- Parallax: 0.26x (noticeably responds to pointer)

**Type D (1 star, 0.2%)** — The anchor star. Always at maximum core brightness.
- 1 white core + 3 concentric warm-white rings (out to 18–22px)
- Core alpha always 1.0; rings modulate subtly with twinkle
- Parallax: 0.50x (moves most — closest apparent depth)

Constellation lines now connect all Type C + D anchors.

### Directional light system (Stars.jsx)

The fog system gains two new gradient types, increasing from 3 to 5 fillRect calls per frame:

- **g4 — Light river**: `createLinearGradient` diagonal across the viewport (upper-left → center-right). Peak opacity 2.6%. Creates the "Milky Way arm" directionality that pure radial gradients cannot achieve. The linear band gives the universe a sense of structure along a specific axis.
- **g5 — Energy focal point**: tight radial gradient (16% viewport width) at mid-upper position. Slightly warmer tone `rgba(255,248,235)` vs. the standard warm white — suggests an ionized hydrogen region (stellar nursery). Peak opacity 2.8%.

The dust void (g3) is strengthened from 4.0% to 6.0% — the increased dark contrast makes adjacent lit regions feel brighter.

### Nebula system — 3 tiers, 10 orbs (Nebula.jsx + Nebula.module.css)

Previous: 7 orbs, all warm-white, all blur(90px), opacity 0.05–0.12. Barely visible, undifferentiated.

New: 10 orbs across 3 structural tiers. Each orb represents a distinct physical nebula type with its actual emission color.

**Tier 1 — Structural (orbSix, orbSeven):** 86–90rem, blur(70–75px), opacity 0.08–0.09.
- orbSix: deep violet `rgba(45,15,78)` — molecular cloud, upper-right
- orbSeven: cold blue `rgba(10,26,82)` — reflection nebula structure, lower-left
- Purpose: Set the large-scale color temperature of cosmic regions. At these values the effect is atmospheric — the brain perceives it as spatial depth, not as a colored blob.

**Tier 2 — Emission clouds (orbOne–orbFive):** 42–54rem, blur(46–55px), opacity 0.11–0.13.
- orbOne: amber `rgba(188,96,22)` — HII region (ionized hydrogen)
- orbTwo: deep magenta `rgba(90,12,60)` — mixed H-alpha + forbidden lines
- orbThree: teal `rgba(10,68,88)` — OIII emission (doubly ionized oxygen)
- orbFour: violet `rgba(58,10,88)` — NII forbidden lines
- orbFive: burnt rose `rgba(118,28,44)` — warm dust cloud (scattered starlight)

Reduced blur (vs. 90px) gives each cloud a defined edge. Two-stop radial gradients (dense inner core + transparent outer) create internal density variation — the cloud feels heavier at center, lighter at edge.

**Tier 3 — Hot spots (orbEight, orbNine, orbTen):** 12–16rem, blur(18–22px), opacity 0.14–0.15.
- orbEight: blue-white `rgba(168,208,255)` — stellar nursery, upper area
- orbNine: warm white `rgba(255,232,172)` — stellar core region, mid-right
- orbTen: amber `rgba(222,132,50)` — hot spot, lower-right

At blur(18–22px) these orbs have **visible edges** — the brain reads them as objects with form, not diffuse glow. Positioned inside the Tier 2 clouds they create "internal structure" suggesting that each nebula contains stellar activity. The overlap between Tier 2 and Tier 3 at `mix-blend-mode: screen` automatically creates brighter cores where the layers intersect.

### Performance

All canvas changes integrated into the existing single rAF loop. Five fog fillRects replace three — cost increase < 0.01ms/frame. Star arc count increased from ~701 to ~1,147/frame (due to multi-layer rendering per star), still well within 60fps budget. All nebula changes are pure CSS transforms composited by GPU — zero JS cost.

| Metric | Before | After |
|---|---|---|
| Canvas arc calls/frame | ~701 | ~1,147 |
| Fog fillRect/frame | 3 | 5 |
| Nebula orbs | 7 | 10 |
| Nebula colors | warm white only | 8 distinct emission colors |
| Star rendering | 1 arc/star | 2–4 arcs/star (type-dependent) |

### Files Modified

| File | Change |
|---|---|
| `src/components/Universe/Stars.jsx` | Complete star-type system rewrite; light river + focal point added to fog; ultra-distant retained |
| `src/components/Universe/Nebula.jsx` | Render order restructured (Tier 1 first, then 2, then 3); orbEight, orbNine, orbTen added |
| `src/components/Universe/Nebula.module.css` | All 10 orbs redesigned with emission colors, density gradients, reduced blur; 3 new keyframes |

---

## Sprint 6 — Universe 2.0

### Philosophy

The previous universe was visually correct but perceptually flat — all star layers appeared coplanar. The upgrade does not add objects; it adds **depth stratification**. Three independent interventions work together so that no single change is consciously noticeable, but the cumulative effect is that the universe feels dimensionally inhabited.

### Added

**Galactic structure fog — `Stars.jsx`**
Three large radial gradients pre-computed in `resize()` and stored in `fogRef`. Rendered at the very start of each frame, before any star, via three `fillRect` calls:

* **Galactic arm** (upper-left, 58% viewport width): warm white `rgba(242,233,221)` at peak 2.2% opacity — simulates a denser concentration of background stars along one side of the galactic plane.
* **Deep cluster** (upper-right, 36% viewport width): warm white at peak 1.6% — a tighter counterpoint structure. The contrast between the two regions is what the eye decodes as spatial depth.
* **Dust void** (lower-left, 30% viewport width): bg color `rgba(3,4,5)` at 4.0% — a region of cosmic dust absorbing background light. Darkening a region makes surrounding bright areas feel even brighter. Depth through absence, not addition.

All three gradients have **zero parallax**. Structure at cosmological distance is absolutely still relative to the observer. This stillness, contrasted with the moving foreground stars, is the perceptual mechanism that creates a sense of infinite distance. Cost: 3 `fillRect` per frame — negligible.

**Ultra-distant star layer — `Stars.jsx`**
220 sub-pixel particles (radius 0.04–0.16px, alpha 0.008–0.033) representing stars too far to resolve individually. Added as the new innermost layer in `createLayers()`:
* No twinkle — stars at cosmological distance don't scintillate
* No density modulation — uniform distribution simulates the statistical background of unresolved galaxies
* Near-zero parallax (0.004x, 0.003y) — barely perceptible shift creates the transition from "static structure" to "very slowly moving deep field"
* All warm-white (colorIndex 0) — no color temperature variation at this depth
* `PARALLAX.ultraDistant` constant added alongside existing depth multipliers

**Two new nebula orbs — `Nebula.jsx` + `Nebula.module.css`**
The existing 5 orbs covered the periphery but left the upper-center and lower-left regions empty. Two new purely CSS orbs fill those voids:

* **orbSix** (74rem, opacity 0.05, 48s drift): Cool-tinted `rgba(215,228,248)` — slightly blue-white. Color temperature variation signals depth difference to the human visual system. Positioned top-right at extreme scale, drifting slowly into the upper-center. The size difference from existing orbs (which are 26–38rem) creates hierarchical scale.
* **orbSeven** (42rem, opacity 0.06, 42s drift): Warm `rgba(245,232,208)` — fills lower-left quadrant. Separate keyframe trajectory (translate +4rem, -5rem) unsynchronized with any existing orb — maintains the organic, non-repeating character of the system.

Both orbs follow the same architecture as existing ones: `mix-blend-mode: screen`, `will-change: transform`, `filter: blur(90px)`, pure CSS keyframes, zero JavaScript.

### Design Decisions

**Why no new colors?** orbSix appears cool-tinted but is derived from the existing color space: `rgba(215,228,248)` at 5% opacity through 90px blur over a near-black background is perceptually indistinguishable from white. The slight coolness is a temperature signal, not a hue addition.

**Why static fog?** Applying pointer parallax to the fog gradients would break the depth illusion. In reality, structures at infinite distance do not shift when the observer moves. Moving them would subconsciously signal "these are close," which is the opposite of the intended effect.

**Why 220 ultra-distant particles?** Below the threshold where individual particles are distinguishable (sub-pixel radius). Above the threshold where the aggregate effect becomes perceptible (< 150 was too sparse). At 220 uniform-distribution points with alpha 0.008–0.033, the eye reads "texture" not "stars."

**Why a dust void?** The brain calibrates brightness relative to surroundings. A slightly darker region at 4% opacity makes the adjacent bright areas look more luminous without increasing their actual brightness. This is the same technique used in astrophotography processing.

### Performance

| Addition | Cost per frame |
|---|---|
| 3 fog fillRect | ~0.01ms |
| 220 ultraDistant arc+fill | ~0.08ms |
| 2 CSS nebula orbs | 0ms (GPU-composited) |
| Total additional cost | < 0.1ms |

No new rAF loops. No new JavaScript animation loops. All canvas additions integrated into the existing single rAF in `Stars.jsx`. All nebula additions are pure CSS transforms composited by the GPU.

### Files Modified

| File | Change |
|---|---|
| `src/components/Universe/Stars.jsx` | `fogRef`, `PARALLAX.ultraDistant`, `ultraDistant` layer in `createLayers`, fog + ultra-distant render in `draw` |
| `src/components/Universe/Nebula.jsx` | `orbSix`, `orbSeven` div elements |
| `src/components/Universe/Nebula.module.css` | `.orbSix`, `.orbSeven`, `@keyframes driftSix`, `@keyframes driftSeven` |

---

## Sprint 4 — Connected Experience

### Added

**`useSessionLog` — camada de sessões concluídas**
* Novo hook em `src/hooks/useSessionLog.js`.
* Persiste sessões em `localStorage` com chave `odisseia_sessions`.
* Cada registro contém: `id`, `completedAt` (timestamp), `duration` (minutos), `subject` (string ou null), `taskIds` (array de IDs de tasks marcadas done durante a sessão).
* Expõe: `todaySessions`, `totalMinutesToday`, `tasksDoneInSessions`, `logSession`.
* `logSession` é estável (`useCallback([], [])`) — pode ser incluída em deps de efeitos sem causar re-renders desnecessários.

**Pomodoro → Session Log (vinculação automática)**
* Ao clicar "Iniciar", a página do Pomodoro tira um snapshot dos IDs das tasks já concluídas.
* Quando o timer completa naturalmente (running false + isComplete true), calcula quais tasks passaram para `done` durante a sessão comparando com o snapshot.
* Chama `logSession` com `duration`, `subject` e `taskIds` encontrados.
* Usa padrão ref (`subjectRef`, `minutesRef`, `tasksRef`) para ler valores atuais dentro do efeito sem dependências instáveis.

**Pomodoro — campo de matéria (opcional)**
* Input de texto aparece acima dos controles quando o timer não está rodando e não está completo.
* `placeholder`: "Para qual matéria? (opcional)".
* Enter no campo inicia a sessão.
* Campo reseta automaticamente após a sessão ser registrada.
* Visualmente alinhado ao centro, com a mesma linguagem de inputs do design system (border-accent no focus).

**Dashboard — painel Foco conectado ao log**
* Stat do painel Foco agora reflete o histórico do dia: "3 sessões · 75min focados" quando há sessões concluídas; cai para o estado anterior ("Timer pronto" / "Sessão em andamento") caso não haja sessões ainda.
* `panelNote` exibe abaixo do timer: "X tasks concluídas em sessões" quando o log do dia tem tasks vinculadas. Cor bronze-light para destacar como dado ativo, não descritivo.

---

## Sprint 5 — Perceived Performance

### Improved

**Scroll — lighter inertia (Lenis)**
* `duration` reduced 2.2 → 1.8 — scroll deceleration completes sooner; momentum is still smooth but no longer carries on so long it feels heavy.
* `wheelMultiplier` raised 0.8 → 0.9 — each wheel tick covers slightly more distance, reducing the number of ticks needed to traverse sections; feels lighter.

**Page entrance — inner pages appear faster**
* `pageEntrance` duration changed from `duration.base` (1.2s) to an explicit 0.8s.
* Rationale: inner pages (Dashboard, Agenda, Pomodoro, Tasks) are navigated to deliberately. A 1.2s entrance after a nav click felt sluggish. 0.8s is immediate enough to feel responsive while still being a smooth transition.

**Nav hover — immediate response (Sidebar)**
* `.navLink` transition changed from `var(--transition)` (600ms) to `0.25s`.
* `--transition` was designed for slow decorative transitions, not interactive hover states. 600ms on a nav link meant the color change lagged visibly behind the pointer. 250ms is imperceptible as delay but still smooth.

**Card transitions — specific properties only**
* `transition: all 0.6s` replaced with `transition: border-color 0.6s, box-shadow 0.6s, transform 0.6s` in JourneySection, MissionSection, and MissionControlSection cards.
* `transition: all` forces the browser to monitor every CSS property for changes on every frame. Scoping to the three properties that actually change on hover eliminates unnecessary style recalculation.

**Rendering — memoized task filters**
* `Dashboard.jsx` and `MissionControlSection.jsx`: `todayTasks`, `pending`, `done` wrapped in `useMemo`.
* `usePomodoro` causes a re-render every second (timer tick). Without memoization, `tasks.filter(isToday)` and subsequent filters re-ran on every tick even when `tasks` hadn't changed. Memoizing on `[tasks]` / `[todayTasks]` ensures filters only re-run when the underlying data changes.

**Background — viewport cache in Stars.jsx**
* `window.innerWidth` and `window.innerHeight` were read inside the `draw()` callback, which runs ~60 times per second via `requestAnimationFrame`.
* Added `sizeRef` initialized once and updated only in `resize()`. The draw loop and pointer handler now read from the ref instead of the DOM.
* Also applied to `onPointerMove` normalization — pointer coordinates no longer trigger `window.innerWidth/Height` reads on every pointer move event.

---

## Sprint 4 — Scroll Experience

### Improved

**Animation timing — calmer rhythm**
* `duration.fast` increased 0.8s → 1.0s — card stagger reveals no longer feel rushed.
* `duration.base` increased 1.0s → 1.2s — standard section reveals breathe more; content enters the viewport with deliberate pace.
* `duration.slow` increased 1.2s → 1.4s — emphasis animations are now clearly distinct from base.
* `duration.entrance` increased 1.4s → 1.6s — aligned with the longer rhythm (hero entrance calls are explicit, token now consistent).

**Scroll trigger — earlier reveal**
* `viewport.amount` decreased 0.3 → 0.2 in `transitions.js` (applied to all `sectionReveal` calls via shared `viewport` constant).
* `cardReveal` local viewport hardcode also updated 0.3 → 0.2.
* Effect: section animations begin earlier as sections enter the viewport. By the time the user's eye arrives at the content, the reveal has already completed naturally — no visible "pop-in."

**Y travel — more sense of emergence**
* `sectionReveal` default y: 20px → 28px — more vertical displacement gives each section a greater sense of rising into place from the deep.
* All sections standardized:
  - JourneySection: `sectionReveal(20)` → `sectionReveal(28)`
  - MissionSection: `sectionReveal(22)` → `sectionReveal(28)`
  - FocusSection: `sectionReveal(16)` → `sectionReveal(22)` (smaller, no card wrapper)
  - MissionControlSection: `sectionReveal(24)` → `sectionReveal(28)`

**Card stagger — more breathing between panels**
* `cardReveal` stagger delay: `index * 0.10` → `index * 0.14` — the three MissionControl panels now enter with a more perceptible rhythm; each card feels individually deliberate.

**Section padding — more breathing space**
* All homepage sections (Journey, Mission, Focus, MissionControl): `padding: 5rem 2.5rem` → `padding: 6.5rem 2.5rem`.
* Hero bottom: `padding-bottom: 5rem` → `6.5rem` — matches section top padding for continuous visual rhythm.
* Result: more vertical space around cards within each viewport-height section; scrolling feels less "packed."

**Section-to-section blending — gradient transition**
* Every homepage section now has a subtle linear gradient: `rgba(3,4,5,0.14)` at top edge → transparent by 16%, symmetric at bottom → `rgba(3,4,5,0.14)`.
* Applied to: JourneySection, MissionSection, FocusSection, MissionControlSection.
* Effect: the starfield is gently dimmed at section boundaries. As one section exits and the next enters, there is a soft dark-to-light-to-dark rhythm that removes the abrupt cut between sections.
* Uses only the existing background color (`#030405`) at very low opacity — no new colors introduced.

**Hero gradient exit — smoother handoff**
* Hero bottom opacity: `rgba(3,4,5,0.45)` → `rgba(3,4,5,0.55)` — the Hero's darkening gradient now meets the JourneySection's 0.14 entrance gradient more gracefully, eliminating the sudden lightening that occurred at the Hero/Journey boundary.

---

## Sprint 3 — Interface Clarity Audit

### Improved

**Readability — Surface opacity**
* `--surface` increased from 0.48 → 0.55 — cards now feel more solid and contained against the universe backdrop.
* `--surface-elevated` increased from 0.52 → 0.60 — MissionControlSection card has stronger presence.
* `--surface-subtle` increased from 0.38 → 0.44 — inner panel day columns better defined.

**Color & Contrast — Border tokens**
* `--border` corrected from 0.08 → 0.10 to match the DESIGN_SYSTEM specification.
* `--border-strong` increased from 0.12 → 0.16 — hover states more perceptible.
* `--border-accent` increased from 0.18 → 0.24 — today's accent clearly distinguishes the current day from others.

**Color & Contrast — Interactive text elements**
* All expand links (↗ Ver agenda, ↗ Ver todas, ↗ Abrir em tela cheia) upgraded from `--text-muted` → `--text-secondary` — navigation affordances are now discoverable.
* Dashboard `panelLink` (↗ panel navigation): same upgrade.
* Dashboard `subtitle` page subtitle: `--text-muted` → `--text-secondary`.
* MissionControlSection `panelLink` and `focusHint`: upgraded to `--text-secondary`.
* "Adicionar" buttons in JourneySection and Agenda pages: `--text-muted` → `--text-secondary` — critical interactive action now visible.
* Stats showing completion counts (`panelStat`): upgraded across MissionControlSection and Dashboard to `--text-secondary` — information users need to scan at a glance.
* Tasks page `statLabel`: `--text-muted` → `--text-secondary`.
* Pomodoro `durationLabel`: `--text-muted` → `--text-secondary`.
* FocusSection `durationLabel` and expand link: same upgrade.

**Motion — Running state indicator**
* FocusSection timer now receives `.running` CSS class when a session is active — timer transitions from `--bronze-light` (idle) to `--text-primary` (white) when running, making session state immediately obvious without looking at the buttons.

**Dashboard Visibility — Mission Control focus panel**
* MissionControlSection now imports `usePomodoro` and displays the current timer value (`2.2rem` font) in the focus panel — users see the actual session countdown from the overview without scrolling back up.
* Timer color in the panel transitions from `--text-secondary` (idle) to `--bronze-light` (active session), matching the Dashboard panel timer pattern.
* Focus panel hint text simplified: shows "Sessão em andamento." when running, otherwise "Inicie uma sessão de foco."

**Dashboard Visibility — Timer scannability**
* Dashboard `panelTimer` increased from 2.4rem → 3rem — Pomodoro timer on the Dashboard page is readable at a glance.
* Dashboard `bottomLabel` font-size increased from 0.70rem → 0.75rem — section labels in the bottom grid are scannable.

**Typography — Text sizes and line-height**
* `JourneySection` day name font-size: 0.68rem → 0.72rem.
* `JourneySection` subject list font-size: 0.82rem → 0.84rem. Line-height: 1.45 → 1.6.
* `MissionSection` task text line-height: 1.5 → 1.8 (aligns with design system body copy standard).
* `MissionSection` checkmark symbol: 0.65rem → 0.78rem — clearer affordance.
* `MissionSection` empty state line-height: 1.6 → 1.8.
* `MissionControlSection` and `Dashboard` panelItem: 0.82rem → 0.84rem, line-height 1.45 → 1.8.
* `MissionControlSection` panelEmpty: line-height 1.6 → 1.8.
* `Dashboard` agendaItem: font-size 0.82rem → 0.84rem, added line-height 1.8.
* `Agenda` page subjectItem: font-size 0.82rem → 0.84rem, line-height 1.6.
* `Agenda` page day name: 0.68rem → 0.72rem.

**Information Architecture — Hover affordances**
* `MissionSection` task item hover background changed from near-invisible `rgba(3,4,5,0.06)` → subtle bronze tint `rgba(200,155,99,0.05)` — clearly communicates interactivity using the accent color.

**Today accent — Agenda and Journey**
* Both `JourneySection` and `Agenda` page today card background increased from `rgba(200,155,99,0.05)` → `rgba(200,155,99,0.08)` — combined with the stronger `--border-accent` token, today is now clearly identifiable at a glance.

**Progress bar — Pomodoro**
* `progressTrack` height increased from 1px → 2px and background upgraded from `var(--border)` → `var(--border-strong)` — the primary session progress indicator is now visible.

---

## Sprint 0

### Added

* Project vision.
* AI Rules.
* Design System.
* Product Vision.
* Architecture documentation.
* Roadmap.

---

## Sprint 1

### Added

* Procedural universe.
* Infinite stars.
* Smooth scrolling.
* Initial Hero section.

### Improved

* Space atmosphere.
* Visual identity.

### Notes

Work in progress.

---

## Sprint 1 — Continued

### Fixed

* Stars no longer disappear when scrolling — starfield moved to App root level (`position: fixed`).
* Removed duplicate star/nebula/shooting star instances from Hero component.

### Architecture

* Created global animation system (`src/animations/transitions.js`, `variants.js`, `motionPresets.js`).
* All framer-motion timing values (`ease`, `duration`, `viewport`) centralized — no longer scattered across components.
* `UniverseBackground` refactored with explicit layer comments (Layer 0–5) to guide future celestial additions.
* Applied animation presets to Hero, JourneySection, FocusSection, MissionSection, Dashboard, QuickNavigation.

### Improved

* Lenis scroll configuration overhauled for cinematic drift feel:
  * Duration increased from 1.4 to 2.2 seconds.
  * Easing replaced with `easeOutCubic` — smoother deceleration, eliminates abrupt stops.
  * `wheelMultiplier` set to 0.8 — more deliberate, gravity-like movement.
  * `smoothTouch` enabled — consistent experience across devices.
  * `touchMultiplier` set to 1.5 — compensates for slower touch input.
* Added `scroll-behavior: auto` to `html` — prevents browser native scroll from conflicting with Lenis.

---

## Sprint 1 — Universe Expansion

### Added

* Space dust layer (180 sub-pixel particles) rendered inside the existing Stars canvas — zero additional animation loops.
* Dust has its own parallax depth multiplier (`x: 0.012, y: 0.008`) — moves almost imperceptibly, reinforcing the feeling of infinite depth.

### Improved

* Stars canvas now renders 4 depth layers (back to front): dust → tiny → medium → bright.
* Each nebula orb now has its own unique drift keyframe with independent direction, distance and rhythm — organic, non-synchronized movement.
* Removed JS `breathe` rAF loop from `Nebula.jsx` — nebula animation is now pure CSS, eliminating one animation loop entirely.
* Nebula orb blur increased from 60px to 70px — softer, more atmospheric edges.
* Nebula opacities slightly reduced for subtlety and to avoid visual noise.

### Performance

* Reduced total canvas animation loops from 2 to 1 (Stars + Dust share a single rAF).
* Nebula now uses zero JavaScript animation — GPU-composited CSS only.

---

## Sprint 1 — Universe Depth Refinement

### Improved — Universe

* Introduced galactic density nodes: 3 random cluster centers modulate star alpha across the viewport, producing natural voids and richer regions without moving star positions.
* Recalibrated alpha ranges per layer — tiny stars (0.03–0.16), medium (0.10–0.30), bright (0.32–0.70). Prevents all layers from blending into a flat luminous field.
* Replaced single-sine twinkle with dual-sine formula using incoherent frequencies — organic, unpredictable variation. Stars can dim to 8% of alpha.
* Reduced particle counts: dust 180 → 120, tiny 320 → 280, medium 85 → 65, bright 22 → 16. Fewer, more intentional points of light.
* Added radial vignette drawn on canvas — darkens viewport edges (up to 60% opacity), creates observation-window depth effect. Gradient cached at resize.
* Nebula orb opacities reduced 55–60%: now function as barely perceptible ambient light rather than visible painted clouds.
* Nebula blur increased from 70px to 90px — further diffusion, eliminates painterly cloud edges.

### Improved — Interface Cards

* All cards migrated from white glass (`rgba(255,255,255,0.04)`) to dark glass (`rgba(3,4,5,0.38–0.52)`) — preserves glass aesthetic while maintaining legibility against the deeper universe.
* Added `backdrop-filter: blur(12px)` to FocusSection, MissionSection and Dashboard panel — glass material consistency across all cards.
* Border opacity increased from 0.07–0.08 to 0.10 across all cards — slightly more defined edges without breaking elegance.

### Technical Notes

* The body radial-gradient in `odisseia.css` (`#0d1116 → #030405 → #020304`) is unchanged but worth reviewing in a future pass — the top `#0d1116` creates a slight blue-grey lit-from-above feeling that could be replaced with pure deep-space black for maximum darkness at the top of the page.

---

## Sprint 1 — Full Codebase Audit & Fixes

### Architecture

* Consolidated two competing CSS variable systems into one. `variables.css` now redirects — all tokens live exclusively in `odisseia.css`.
* Extended `odisseia.css` with missing tokens: `--text-muted`, `--text-lighter`, `--text-soft`, `--ink`, `--bronze-dark`, `--surface`, `--surface-elevated`, `--surface-subtle`, `--surface-nav`, `--border-strong`, `--border-accent`, `--danger`, `--danger-light`, `--danger-bg`, `--danger-border`, `--shadow-card`, `--radius-sm`, `--ease`.
* Removed duplicate Google Fonts import. Font is now requested once (in `index.css`). Previously also imported inside `typography.css`.
* Renamed `src/components/MissionControl/Dashboard.jsx` → `MissionControlSection.jsx` to eliminate name collision with `src/pages/Dashboard.jsx` (two entirely different components with the same name).
* Updated `HomePage.jsx` import accordingly.
* Created `src/lib/lenis.js` — a thin module that holds the Lenis instance and exposes `scrollTo()`. Prevents native scroll from conflicting with Lenis in `QuickNavigation`.
* Updated `main.jsx` to register the Lenis instance via `setLenis()` after initialization.

### Design

* Fixed white glass hover state on `FocusSection.module.css` — `.frame:hover` now stays dark glass (`rgba(3,4,5,0.40)`) instead of switching to `rgba(255,255,255,0.05)`.
* Fixed white glass hover state on `MissionSection.module.css` — same fix.
* Fixed white glass hover state on `MissionControlSection.module.css` — `.statCard:hover` now stays dark glass.
* Updated `sidebar.css` — sidebar now uses `var(--surface-nav)` = `rgba(3,4,5,0.82)` dark glass instead of `#08090c` opaque.
* Updated `cards.css` — inner page cards now use `var(--surface)` = `rgba(3,4,5,0.48)` dark glass. Universe shows through.
* Updated `global.css` — all global utilities now use ODISSEIA tokens. Button style refined to match design system.
* Updated `typography.css` — inner page typography brought in line with ODISSEIA (weight 500 not 700, Cormorant Garamond scale, bronze-light stat values, uppercase labels).

### Identity

* Fixed sidebar brand name: "FocoEstudo" → "ODISSEIA". Updated i18n key from `navigation.focusEstudo` to `navigation.brand`.
* Cleaned `pt-BR.json` and `en.json` — removed the entire `landing` section containing ghost text from the old "FOCOESTUDO" brand ("Sistema neural de produtividade acadêmica", "FOCOSTUDY", etc.).

### Motion

* Fixed `cardReveal` in `motionPresets.js` — viewport now `{ once: true, amount: 0.3 }` (was missing `amount`, could trigger before element was visible).
* Fixed `overlayPanel` duration — 0.5s → 0.6s (below the minimum established in the system).
* Added `pageEntrance` preset for inner pages — subtle `fadeUp` on mount, consistent with the homepage entrance style.
* Fixed `QuickNavigation.jsx` — now uses `lenis.scrollTo(element)` via `src/lib/lenis.js` instead of native `scrollIntoView`. Scroll through nav links is now cinematic and consistent with manual scroll.
* Applied `pageEntrance` to `Dashboard`, `Agenda`, `Pomodoro`, `Tasks` pages.

### Universe

* Updated `UniverseBackground.jsx` layer comments — corrected "Layer 4 — (future) Constellations" (constellations were already implemented in Sprint 1). Comments now reflect actual current implementation.

---

## Sprint 1 — Documentation Sprint

### Added

* `docs/PRODUCT_VISION.md` — was referenced in START_HERE.md but did not exist. Now documents what ODISSEIA is, the astronaut metaphor, emotional contract, core features and success criteria.
* `docs/INDEX.md` — complete documentation map with quick-reference lookup table.
* `docs/design/` — new design reference library subfolder.
* `docs/design/DESIGN_SYSTEM.md` — precise implementation tokens: CSS variables, color reference table, dark glass variants, typography scale, z-index stack, shadow values.
* `docs/design/DESIGN_PRINCIPLES.md` — decision-making framework distilled from philosophy into actionable questions and permanent rules.
* `docs/design/MOTION_GUIDELINES.md` — animation system documentation: core values from transitions.js, variant library, preset usage, universe rAF rules, forbidden patterns.
* `docs/design/ART_DIRECTION.md` — visual references, universe layer system, parallax depth table, scroll metaphor, observation-window effect, dark glass rationale.
* `docs/design/COMPONENT_RULES.md` — section anatomy, card specs (standard + stat + hover), navigation rules (QuickNav vs Sidebar), Hero rules, Universe architecture.
* `docs/design/VISUAL_LANGUAGE.md` — surface hierarchy table, dark glass variants, border specs, shape system, typography composition, icon rules, z-index stack.
* `docs/design/ANTI_PATTERNS.md` — comprehensive prohibition list with explanations: visual, animation, architecture and content anti-patterns.

### Fixed

* `docs/ODISSEIA_DESIGN_SYSTEM.md` — typo on line 1 (`.#` → `#`).
* `docs/START_HERE.md` — broken reading order: was referencing `DESIGN_SYSTEM.md` (wrong filename) and `PRODUCT_VISION.md` (missing file). Both now correct and the document now includes a complete reading order with descriptions and a design library table.
* `docs/PROJECT_ARCHITECTURE.md` — was outdated: did not document the `animations/` folder created in Sprint 1, the Universe component system, or the actual component tree. Now includes full structure.

### Updated

* `docs/ROADMAP.md` — Sprint 1 marked Completed with full delivery list.
* `docs/ODISSEIA_DESIGN_SYSTEM.md` — added note pointing to `docs/design/` for implementation specs.

---

## Sprint 1 — Interface Clarity Refinement

### Removed

* `backdrop-filter: blur(14px)` from `JourneySection .text`.
* `backdrop-filter: blur(12px)` from `FocusSection .frame`.
* `backdrop-filter: blur(12px)` from `MissionSection .content`.
* `backdrop-filter: blur(12px)` from `Dashboard .panel`.
* `backdrop-filter: blur(10px)` from `Dashboard .statCard`.
* `body::before` pseudo-element in `background.css` — stale orange/bronze radial-gradient overlay predating the current universe system. Was adding diffuse warm fog over the entire page.

### Preserved

* `backdrop-filter: blur(16px)` on `QuickNavigation .toggle` — functional justification: small fixed button floating above a live animated canvas. Blur prevents legibility loss when bright stars appear directly behind the icon.
* `filter: blur(90px)` on all `Nebula` orbs — this blur is part of the universe layer, not the interface. It converts color orbs into diffuse ambient light. Removing it would make the orbs visible as colored shapes.

### Technical Notes

* `background.css` (`body::before`) was a leftover from an earlier visual pass. It referenced `rgba(255,150,90,0.1)` orange gradients that conflict with the current deep-space color palette. File is now a stub comment.
* The hover state of `FocusSection .frame` transitions to `linear-gradient(145deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))` — a white glass gradient that visually conflicts with the dark glass background on rest state. Worth reviewing in a future refinement pass.

---

## Sprint 2 — Visual Audit & Refinement

### Visual Improvements

* Standardized all three homepage section cards (`JourneySection`, `MissionSection`, `MissionControlSection`) to full COMPONENT_RULES hover spec: added `box-shadow: var(--shadow-card)` and `transform: translateY(-6px)` on hover. Cards now animate as one unified design language.
* Upgraded all section card transitions from `border-color` only → `all 0.6s var(--ease)`, making hover state smooth across all three properties simultaneously.
* Corrected `MissionSection` card width from `min(680px)` → `min(760px)` to match the VISUAL_LANGUAGE.md spec for section content containers.
* Replaced white glass hover on `MissionSection .item` — `rgba(255,255,255,0.03)` → `rgba(3,4,5,0.06)` — dark glass micro-highlight consistent with design philosophy.

### Consistency Improvements

* Rebuilt `LanguageSwitcher.module.css` from scratch to conform to the design system:
  * Removed `backdrop-filter: blur(8px)` — only QuickNavigation toggle is allowed this property.
  * Replaced `rgba(255,255,255,0.05)` white glass background → `var(--surface-subtle)` dark glass.
  * Fixed `border-radius: 4px` (sharp corner, anti-pattern) → `var(--radius-sm)`.
  * Fixed `z-index: 1000` → `z-index: 20` to match the established z-index stack.
  * Fixed easing from `ease` → `var(--ease)` (the ODISSEIA cubic-bezier).
  * Removed `transform: scale(0.95)` on `:active` — scale anti-pattern.
  * Replaced hardcoded pixel values (`font-size: 12px`) → rem-based equivalents.
  * Replaced hardcoded `rgba` color values → design system tokens.
* Replaced hardcoded `border-radius: 6px` on `MissionControlSection .focusBtn` → `var(--radius-sm)`.
* Replaced hardcoded `border-radius: 6px` on `JourneySection .input` → `var(--radius-sm)`.
* Replaced hardcoded `border-radius: 8px` on `MissionSection .item` → `var(--radius-sm)`.
* Replaced hardcoded `border-radius: 8px` on `global.css .subject-list li` → `var(--radius-sm)`.
* Replaced `rgba(255,255,255,0.05/0.08)` white glass on `global.css .btn-secondary` → `var(--surface-subtle)` and `var(--surface)` dark glass.

### Motion Improvements

* Standardized all transition durations below the design system minimum. The approved floor is `0.4s` for UI interactions. Corrected files:
  * `MissionSection` — `.item` `0.2s` → `0.4s`; `.text`, `.submit`, `.input`, `.expand` `0.3s` → `0.4s`
  * `FocusSection` — `.durationBtn`, `.btn` `0.3s` → `0.4s`; `.expand`, `.btnGhost` `0.3s` → `0.4s`
  * `JourneySection` — `.add`, `.expand` `0.3s` → `0.4s`; `.subject .remove` `0.2s` → `0.4s`
  * `QuickNavigation` — `.toggle` `0.3s` → `0.4s`; `.link` `0.2s` → `0.4s`; `.expand` `0.2s` → `0.4s`
  * `MissionControlSection` — `.focusBtn` `0.3s` → `0.4s`
  * `LanguageSwitcher` — `0.3s ease` → `0.4s var(--ease)`

### Code Cleanup

* `animations.css` — file was a single comment line with no keyframes. Content unchanged — confirmed as a placeholder for future keyframes per project intention.
* `variables.css` — confirmed empty redirect stub. No action needed.

### Technical Notes

* `FocusSection .timer` uses `text-shadow: 0 0 80px rgba(200,155,99,0.2)` — a very faint bronze glow on the main timer instrument. Technically falls under the glow anti-pattern but opacity is extremely low (0.2). Flagged for owner decision in a future pass.
* `ShootingStar.jsx` is imported in `UniverseBackground` but renders `opacity: 0` permanently — no animation keyframe defined. Dead render, zero visual cost. Should be either implemented or removed in a future sprint.

---

## Sprint 2 — Technical Recommendations Implemented

### Universe

* Activated `ShootingStar` component — was imported but visually inactive (framer-motion animation was present but CSS base position made placement unreliable).
  * Fixed CSS base position: `inset: auto auto 18% 8%` → `top: 0; left: 0` so framer-motion vw/vh positioning works from a clean origin.
  * Added `rotate` style derived from the travel angle (atan2 of dx/dy) — the streak now visually aligns with the direction of travel.
  * Reduced streak opacity peak from 0.6 to 0.55 and softened gradient opacity (0.85/0.6 → 0.72/0.45) — less dramatic, more celestial.
  * Fixed easing from `"easeInOut"` (forbidden) → `[0.22, 1, 0.36, 1]` — the ODISSEIA cubic-bezier.
  * Adjusted spawn interval from 30–90s → 40–100s — rarer, more surprising.
  * Stars now always have directional travel (upper-left or upper-right → lower-opposite) instead of random scatter.

### Visual

* Removed `text-shadow: 0 0 80px rgba(200,155,99,0.2)` from `FocusSection .timer` — glow anti-pattern. The timer instrument is legible without it.

### Architecture — CSS Modules

* Created `src/pages/Pomodoro.module.css` — all Pomodoro page styles moved from inline to module.
* Created `src/pages/Dashboard.module.css` — layout, header, panel grid, agenda list styles extracted from inline.
* Created `src/pages/Agenda.module.css` — grid, day cards, subject list, add button moved from inline. Removed `onMouseEnter/onMouseLeave` JS hover handlers — CSS `:hover` in the module handles these now.
* Created `src/pages/Tasks.module.css` — stat row, stat cards, labels moved from inline/global classes.
* Created `src/components/Sidebar.module.css` — sidebar styles co-located with `Sidebar.jsx`.
* Updated `Sidebar.jsx` to use CSS Modules instead of global class strings.
* Cleaned `src/styles/cards.css` — removed page-specific dead classes (`.stat-card`, `.badge`, `.badge-done`, `.agenda-card`, `.pomodoro-card`). Only the shared `.card` base remains.
* Cleaned `src/styles/sidebar.css` → stub comment. All sidebar styles now live in `Sidebar.module.css`.
* Removed dead utility classes from `global.css` — `.stats-row`, `.agenda-grid`, `.sidebar`, `.sidebar-nav` (all pages now use their own modules for these).

### Code Cleanup

* `Pomodoro.jsx` — removed all inline styles (was entirely inline). Now clean JSX with semantic class names.
* `Dashboard.jsx` — removed inline styles from container, headers, panel grid, agenda list. Removed `onMouseEnter/onMouseLeave` JS color handlers from panel links — CSS `:hover` handles these now.
* `Agenda.jsx` — removed inline styles from grid, day cards, subject list, inputs and buttons.
* `Tasks.jsx` — removed inline styles from headers and stat cards.
