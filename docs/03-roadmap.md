# Moneyballs — Build Roadmap

> Phased so the **fun is proven before content is built**. Each milestone ends with a
> playtest on a real phone (Netlify/PWA). See [`01-game-design.md`](01-game-design.md)
> for *what* and [`02-tech-plan.md`](02-tech-plan.md) for *how*.

---

## M0 — Core-loop prototype  *(prove the fun)* — ✅ **IMPLEMENTED**
**Goal:** prove that *steering a readable cascade into the right buckets is fun.*
- [x] One hand-built board (no generation yet) — `src/game/board.ts`.
- [x] Matter.js drop with tuned restitution + **velocity cap** + seeded RNG —
      `src/physics/engine.ts`, `src/core/rng.ts`.
- [x] 3 ball colors, S/M/L sizes — `src/config.ts`, `src/game/balls.ts`.
- [x] Two adjustable objects: **resizable sieve** (signature) + **rotatable ramp**,
      drag/handle controls — `src/input/controls.ts`.
- [x] Colored buckets + scoring (match = full value), goal + win/lose, study→drop→
      resolve micro-loop with countdown & Drop-Now — `src/game/Game.ts`.
- [x] PixiJS render synced to physics; minimal HUD — `src/render/view.ts`, `src/ui/hud.ts`.
- [x] Builds clean (`npm run build`), unit tests pass (`npm test`), headless physics
      smoke-checked (no tunneling through thin geometry).
- **Exit criteria (still to do — needs a human):** confirm it's *fun* to play for
  60 seconds on a real phone. The `🔬` rows below are what that playtest answers.

  > ⚠️ **Verification gap:** this was built and verified headless (typecheck + build +
  > tests + a physics smoke test). It has **not** been visually run in a browser yet.
  > First step on a machine with a browser: `npm run dev` and watch a full drop.

## M1 — Level lifecycle  *(make it a "level")*
- Study phase + 60s countdown + **Drop Now** skip + ghost-trajectory hint.
- Goal threshold, win/lose resolution screen.
- First **juice pass**: coin chimes, particles, screen shake, near-miss FX.

## M2 — Roguelike frame  *(make it a "run")*
- Run chaining (level → level until a goal is missed).
- **Cash** + between-level **shop** with 4–5 starter upgrades (crystal ball, slow-mo,
  +time, extra wave, magnet).
- Save system for settings.

## M3 — Procedural generator  *(make it endless & fresh)*
- `LevelGenerator` (template + modifier-budget) + **solvability check**.
- 4–6 templates; difficulty levers wired to level number, introduced one at a time.

## M4 — Meta layer  *(make failure feel like progress)*
- Permanent **Meta** currency + meta-upgrade tree.
- Cosmetic ball/bucket skins. Surplus→Meta conversion.

## M5 — Ship  *(make it a real app)*
- **Capacitor** iOS/Android builds.
- Accessibility pass (color-blind palette+icons, reduce-motion, haptics, hand-mirror,
  game-speed).
- Balance tuning from accumulated playtests; store assets & submission prep.

---

## Open questions / playtest TODOs

These are deliberately deferred to be answered by playtesting, not guessed up front:

- **Restitution / velocity sweet spot** — exactly how bouncy before it feels
  uncontrollable? (Tune in M0.)
- **Wrong-color payout** — strict 0, or a small partial? (A/B in M1.)
- **Goal tightness** — what surplus % feels rewarding but not trivial? (M2/M3.)
- **Tap-to-nudge pegs** — does direct peg nudging add fun or just chaos? (M0/M1 trial.)
- **PixiJS vs. Phaser** — confirm at M0; cheap to switch since both use Matter.js.
- **Study-phase length** — is 60s too long for short levels? Consider scaling to board
  complexity.
- **Number of colors per difficulty band** — where does cognitive load tip into stress?
- **Run length** — how many levels before a typical run ends? Tune the goal curve to
  hit the 3–7 min early-run target.
- **Monetization** (if ever) — the optional "continue/revive" is the only hook flagged;
  decide much later, keep cosmetics non-pay-to-win.
