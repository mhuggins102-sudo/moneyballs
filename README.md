# Moneyballs 🎱💰

> *A one-thumb physics arcade game. Watch the board for a minute, plan your routes,
> then tilt ramps, resize sieves, and slide gates in real time to funnel a cascade of
> colored balls into matching cash buckets. Beat the level's payout goal, bank the
> surplus, buy wild crystal balls and slow-mo, and push your luck one more level.*

**Status:** 🛠️ **M0 core-loop prototype implemented** (TypeScript + PixiJS + Matter.js).
Design docs live in [`docs/`](docs/). Next up: the M1 juice/level-lifecycle pass
(see [`docs/03-roadmap.md`](docs/03-roadmap.md)).

## Running the prototype

```bash
npm install
npm run dev      # Vite dev server — open the printed URL (use your phone for portrait)
```

Other scripts:

```bash
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build (host-exposed for phone testing)
npm test           # Vitest unit tests (RNG determinism, goal math)
npm run typecheck  # tsc --noEmit
```

**How to play the M0 loop:** A 15s **study** countdown lets you pre-aim — drag the
orange **ramp** to rotate it, drag either white **gap handle** to resize the
**sieve**. Tap **DROP NOW** to start early. During the **drop**, keep adjusting in
real time to steer falling balls into the **matching-color bucket** (small balls fall
through the sieve gap to the center; big balls ride the slopes to the sides). Beat the
**goal** to clear; tap **PLAY AGAIN** for a fresh ball sequence.

---

## The pitch in one breath

Colored, differently-sized balls drop from the top of a portrait screen and cascade
through pegs, ramps, and **sieves** on their way down. At the bottom sit colored cash
buckets. Land a ball in a **matching-color** bucket and you earn money. You don't
control the balls directly — you reshape the board *in real time* (rotate ramps,
pinch sieve holes to re-route lanes, slide gates, swing a paddle) to steer the
cascade toward profit. Beat each level's money **goal** to advance; bank the
**surplus** to buy upgrades. It's a **roguelike run** — fail a goal and the run ends,
but you keep permanent currency so you come back stronger. Mobile-only, portrait,
designed to be smooth and juicy.

## How to read these docs

| Doc | What's inside |
| --- | --- |
| [`docs/01-game-design.md`](docs/01-game-design.md) | The full GDD: core loop, fun pillars, anti-frustration rules, object vocabulary, economy, levels, controls/UX. |
| [`docs/02-tech-plan.md`](docs/02-tech-plan.md) | Recommended stack (TypeScript + PixiJS + Matter.js + Capacitor), architecture, performance, and why-not-the-alternatives. |
| [`docs/03-roadmap.md`](docs/03-roadmap.md) | Phased build plan (M0–M5) and open playtest questions. |
| [`docs/decisions-checklist.md`](docs/decisions-checklist.md) | Every design decision that must be locked, with the recommended choice and its status. |

## Design pillars (the north star)

1. **Readable chaos** — exciting motion you can still plan around.
2. **Agency under pressure** — plan in the study phase, react in the drop phase.
3. **The slot-machine moment** — a cascade resolving into matching buckets is the hit.
4. **Near-miss psychology** — "so close" fuels the retry.
5. **Failure is progress** — every lost run banks permanent currency.
6. **Fresh but familiar** — a fixed object vocabulary, endlessly recombined.

## Platform & stack (summary)

- **Mobile-only, portrait.** Ships to iOS + Android (and as a PWA for instant testing).
- **TypeScript** + **PixiJS** (WebGL 2D rendering) + **Matter.js** (tuned 2D physics) +
  **Capacitor** (native app wrapping). See the tech plan for the full rationale.
