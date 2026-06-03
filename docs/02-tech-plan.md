# Moneyballs — Technical Plan

> How we build the game described in [`01-game-design.md`](01-game-design.md).
> Build order is in [`03-roadmap.md`](03-roadmap.md).

---

## Constraints we're designing around

1. **Claude builds it.** The stack must be one Claude Code can author, **run, and
   verify inside a headless Linux container**, with a fast iteration loop.
2. **Mobile-only, portrait.** Must ship to iOS + Android app stores.
3. **Action-smooth.** 60fps target; animation/flow is a core feature, not polish.
4. **Real, steerable physics.** 2D rigid-body simulation, tuned for control (not chaos).

---

## Recommended stack

| Layer | Choice | Why |
| --- | --- | --- |
| **Language** | **TypeScript** | Type safety for a growing codebase; best-in-class tooling; the whole web ecosystem. |
| **Rendering** | **PixiJS** (WebGL 2D) | Extremely smooth, mobile-friendly, fine-grained animation control. *(Phaser 3 is the batteries-included alternative — see below.)* |
| **Physics** | **Matter.js** | Mature 2D rigid-body engine; easy to tune restitution / velocity caps; deterministic with a fixed timestep + seeded RNG. *(Rapier.js is the higher-perf fallback.)* |
| **Mobile packaging** | **Capacitor** | Wraps the web build into native iOS/Android apps for the stores; also gives an instant **PWA** for on-phone testing. |
| **Preview / hosting** | **Netlify** | Deploy each build to a URL so the user playtests on a real phone immediately. *(Netlify MCP is available in this environment.)* |
| **Build / dev** | **Vite** | Fast dev server + optimized production builds. |
| **Tests** | **Vitest** | Unit tests for economy, generator, and solvability logic. |
| **Quality** | **ESLint + Prettier** | Consistent style; catch errors early. |
| **Persistence** | **Capacitor Preferences / localStorage** | Save meta-progression and settings. |

### Why this beats the alternatives
- **Unity / Godot** — the strongest raw game engines, but Claude **can't run or verify
  them headless** in this environment, and the build/verify loop is far slower for an
  AI-driven project. Reconsider only if web performance proves insufficient on target
  phones.
- **Flutter + Flame (Forge2D)** — capable, but weaker physics-action pedigree and a
  smaller arcade-game ecosystem than the web stack.
- **Native Swift (SpriteKit) / Kotlin** — great per-platform feel, but ~2× the work
  and no shared codebase.
- **The web + Capacitor path wins** on all four constraints at once: smooth WebGL
  physics, one codebase → both stores, instant phone playtesting, and the fastest
  Claude author→run→verify loop.

> **PixiJS vs. Phaser 3:** Phaser bundles scenes, asset loading, input, and a physics
> bridge — faster to start. PixiJS is pure rendering, giving maximum control over the
> "juice" with a thin custom game layer on top. **Recommendation: PixiJS + a small
> custom layer**, with Phaser as the fallback if we want to move faster early on. This
> is cheap to revisit at M0 since both consume Matter.js the same way.

---

## Architecture

A lightweight **system-based** design (ECS-lite — entities are plain data, systems own
behavior), so physics, rendering, input, and economy stay decoupled and testable.

```
src/
  core/
    rng.ts            # Seeded PRNG — shared by generator AND physics for determinism
    loop.ts           # Fixed-timestep update loop, decoupled from render
    events.ts         # Lightweight pub/sub (match!, near-miss, level-complete)
  physics/
    PhysicsSystem.ts  # Matter.js world: tuned restitution, velocity caps, collisions
    bodies.ts         # Factory: balls, pegs, ramps, sieves, gates, buckets
  render/
    Renderer.ts       # PixiJS stage; syncs sprites to physics bodies
    juice.ts          # Particles, screen shake, coin chimes, near-miss FX
  input/
    InputSystem.ts    # Gestures → object adjustments (drag/pinch/slide/tap)
  game/
    SpawnSystem.ts    # Ball waves
    EconomySystem.ts  # Cash, surplus, payout tally
    LevelGenerator.ts # Template + modifier-budget procedural generation
    Solvability.ts    # Cheap reachability check before a board is shown
    UpgradeSystem.ts  # Per-run shop + permanent meta-tree
    SaveSystem.ts     # Persist meta-progression & settings
    GameState.ts      # Study → drop → resolve → shop state machine
  ui/
    hud, study-phase, shop, results screens
  data/
    objects.ts        # The fixed object vocabulary
    templates.ts      # Level templates
    balance.ts        # Tunable economy/difficulty constants (placeholders)
```

### Key architectural rules
- **One seeded RNG** drives both the level generator and the physics world so a given
  seed always produces the same board *and* the same ball behavior → fairness +
  reproducibility (lets us debug "why did this miss?" and back the anti-frustration
  promise of "the game didn't cheat").
- **Fixed-timestep physics, decoupled from render.** Physics steps at a constant rate;
  rendering interpolates. Keeps the simulation deterministic across devices and frame
  rates.
- **Balance constants isolated in `data/balance.ts`** so tuning never touches logic.
- **Solvability gate:** no board is shown to the player until a cheap check confirms the
  goal is reachable from *some* arrangement.

---

## Performance plan (60fps on mid-tier phones)

- **Object pooling** for balls and particles (no per-frame allocation / GC churn).
- **Sprite batching** via PixiJS; share textures.
- **Cap concurrent physics bodies**; retire balls that hit the floor promptly.
- **Decoupled fixed-timestep** physics with render interpolation.
- **Graceful degradation:** drop particle density and screen-shake before ever
  touching physics fidelity or frame rate.
- Profile on a real low-end Android early (via the Netlify/PWA build) — don't trust the
  desktop dev machine.

---

## Tooling & environment

- **Vite** dev server + build; **Vitest** for logic unit tests; **ESLint + Prettier**.
- A **SessionStart hook** (set up via the `session-start-hook` skill) so future Claude
  Code web sessions automatically install dependencies and run tests/builds — keeping
  the project verifiable in the cloud environment.
- **Netlify** deploys for on-phone playtesting each milestone; **Capacitor** builds for
  store submission at M5.

---

*Next: [`03-roadmap.md`](03-roadmap.md) for the milestone-by-milestone build order.*
