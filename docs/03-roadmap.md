# Moneyballs — Build Roadmap

> Phased so the **fun is proven before content is built**. Each milestone ends with a
> playtest on a real phone (Netlify/PWA). See [`01-game-design.md`](01-game-design.md)
> for *what* and [`02-tech-plan.md`](02-tech-plan.md) for *how*.

---

## M0 — Core-loop prototype  *(prove the fun)*
**Goal:** prove that *steering a readable cascade into the right buckets is fun.*
- One hand-built board (no generation yet).
- Matter.js drop with tuned restitution + velocity caps + seeded RNG.
- 3 ball colors, S/M/L sizes.
- Two adjustable objects: **resizable sieve** (signature mechanic) + **rotatable ramp**.
- Colored buckets + basic scoring (match = full value).
- PixiJS render synced to physics; minimal HUD.
- **Exit criteria:** it's fun to play for 60 seconds on a phone. If not, iterate on
  physics tuning and controls *before* anything else.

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
