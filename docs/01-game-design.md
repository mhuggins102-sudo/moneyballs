# Moneyballs — Game Design Document

> The "what the game is and why it's fun" doc. Tech lives in
> [`02-tech-plan.md`](02-tech-plan.md); the build order in
> [`03-roadmap.md`](03-roadmap.md); the locked-decision tracker in
> [`decisions-checklist.md`](decisions-checklist.md).

---

## A. Title & elevator pitch

**Working title: *Moneyballs*.** Alternates to consider: *Drop & Cash*, *Sieve*,
*Cascade*, *Payola*.

> A one-thumb physics arcade game. Watch the board for a minute, plan your routes,
> then tilt ramps, resize sieves, and slide gates in real time to funnel a cascade
> of colored balls into matching cash buckets. Beat the level's payout goal, bank the
> surplus, buy wild crystal balls and slow-mo, and push your luck one more level.

**Genre touchstones** (for tone, not cloning):
- **Peggle** — color + juice + satisfying bounces.
- **Pachinko / Plinko** — balls dropping into value buckets; gambling thrill.
- **The Incredible Machine** — the player arranges/adjusts the contraption.
- **Suika / merge games** — the chill-but-tense "one more go" loop on mobile.
- **Balatro** — a roguelike run + between-round shop that makes *failure feel like
  progress*.

---

## B. Core loop

This is the heartbeat of the game. Everything else exists to support it.

### Per level
1. **Study phase (~60s, skippable).** The board is laid out and **frozen**. The player
   previews the ball spawn pattern, sees each bucket's color and value, and
   **pre-positions adjustable objects**. A faint **ghost-trajectory hint** shows a
   sample ball's likely path so planning is informed, not blind. A **Drop Now** button
   skips the remaining timer (rewards confident players; never punishes cautious ones).
2. **Drop phase (~20–40s, timed).** Balls spawn in waves and fall. The player adjusts
   objects **in real time** — drag-rotate ramps, pinch sieve holes, slide gates,
   swing a paddle. Physics resolves; balls land in buckets, drains, or the floor.
3. **Resolve.** Tally **earnings vs. goal**. Matching ball→bucket = full value. Juice
   burst, running coin total with rising pitch, near-miss callouts for the misses.
4. **Shop / upgrade.** Spend **surplus** (earnings − goal) on per-run upgrades and
   consumables, then face the next level with a higher goal.

### Per run (roguelike)
Chain levels until you miss a goal → **run ends** → a fraction of lifetime earnings
converts to permanent **Meta** currency → spend it in the meta-shop → start a fresh,
stronger run.

### The fun hypothesis to prove first
*Steering a chaotic-but-readable cascade into the right buckets is satisfying on its
own.* Economy, meta-progression, and cosmetics are scaffolding around that ~30-second
moment. The **M0 prototype** exists solely to validate this.

---

## C. Decisions that must be locked

The full tracker lives in [`decisions-checklist.md`](decisions-checklist.md). The
recommended choices, with brief rationale:

1. **Physics model — Matter.js rigid bodies, globally tuned.** Restitution ~0.4–0.6
   (bouncy, not pinball-manic), capped max velocity, slight drag, **fixed timestep**
   for determinism, **seeded RNG** per level so a board is reproducible and fair.
2. **Degree of control — steerable, not piloted.** The player never touches a ball
   directly (except the crystal/wild consumable); they reshape the **environment**:
   - **Drag-rotate** ramps/wedges — snap to coarse angles for thumb precision.
   - **Pinch / drag-resize sieve holes** — changes which ball *sizes* fall through vs.
     ride over → re-routes lanes. **Signature mechanic; gets the most polish.**
   - **Slide** gates / lane-switchers along a track to open/close paths.
   - **Drag a paddle/deflector** left↔right at a choke point for last-second saves.
   - *(Evaluate)* **tap-to-nudge pegs** for a small impulse — may add too much chaos.
3. **Color & matching — start at 3 colors, scale to ~5 max.** Color-blind-safe palette
   **plus a secondary shape/icon** on every ball and bucket (never color alone).
   - Match → **full value**. Wrong color into a bucket → **0** (recommended; small
     partial is a playtest toggle). Floor/drain → **0**. **No negative money** by
     default (penalty buckets reserved as an optional hard-level modifier).
4. **Ball attributes** — color, **size** (S/M/L drives sieve routing), value weight,
   mass/bounciness, special tags (wild/crystal, heavy, splitter, glass).
5. **Bucket attributes** — color, width (smaller = harder, higher value), position,
   base value, multiplier flag. Some buckets **move** on later levels.
6. **Scoring / goal** — goal ≈ f(ball count × avg value × expected match rate), tuned
   so a skilled, calm player clears ~110–130% of goal: surplus exists but isn't trivial.
7. **Economy — two currencies.** **Cash** (in-run, spent in the shop each level) and
   **Meta** (permanent, earned as a % of lifetime cash on death). Goal scaling
   intentionally outpaces raw cash so upgrades stay meaningful (anti-inflation).
8. **Upgrade catalog** — see Section F.
9. **Difficulty & failure** — see Section G.
10. **Study phase** — 60s cap, **Drop Now** skip, and a limited "preview a test ball"
    button rather than a full free simulation.
11. **Session length** — ~3–7 min per run early, longer as players improve; built for
    portrait, one-hand, commute-friendly play.
12. **Randomization vs. familiarity** — **template-based procedural generation** (Sec. E).
13. **Ergonomics** — all interactables in the **lower 2/3** of the portrait screen
    (thumb zone); the top third is mostly spawn/preview.
14. **Accessibility** — color-blind palette + icons, reduce-motion toggle, haptics
    toggle, left/right-hand layout mirror, adjustable game speed.
15. **Audio / juice** — coin chimes pitching up with combos, near-miss whoosh,
    bucket-fill splash, screen shake scaled to payout, particle bursts. **Juice is a
    first-class feature, not a polish-later task.**

---

## D. What makes it fun / addictive

### Design pillars
1. **Readable chaos.** Motion must be exciting yet *predictable enough* that a good
   plan pays off. Ghost-trajectory hints + coarse-snap controls keep it fair.
2. **Agency under pressure.** The study phase rewards planning; the drop phase rewards
   reflexes. Two skill expressions per level.
3. **The slot-machine moment.** A cascade resolving into a row of matching buckets with
   escalating coin chimes is the dopamine hit. Maximize juice here.
4. **Near-miss psychology.** A ball that *just* misses gets a distinct sound/animation —
   "so close" fuels the retry, and never feels cheap because the player saw *why*.
5. **Failure is progress.** Every run ends in permanent Meta currency, so a lost run
   still moves you forward. This removes the sting and powers "one more run."
6. **Meaningful shop choices.** Between-level upgrades create build variety and
   anticipation ("two more levels and I can afford the magnet").
7. **Fresh but familiar.** Template generation means players master a vocabulary of
   objects, then face new arrangements — competence *and* novelty together.
8. **Generous early, spicy later.** Early levels are nearly impossible to fail (teach by
   succeeding); each difficulty lever arrives one at a time with a named tutorial beat.

### Anti-frustration rules (the "don't rage-quit" list)
- **No mid-level hard fail** — every drop finishes and shows a score.
- **No negative money by default** — worst case is earning nothing.
- **Deterministic seeds** → "I could've done better," never "the game cheated."
- **Always show why a ball missed** — visible trajectory, no off-screen RNG.
- **Skippable timers and animations**; **one-tap fast retry** to start a new run.
- **Difficulty levers introduced individually**, telegraphed, and tutorialized.
- **Surplus economy** means even a barely-passed level still grants *some* shop power.

---

## E. Object vocabulary — "dynamic yet always familiar"

A **fixed catalog** of ~10–12 object types, recombined by a template generator. The
player masters the vocabulary, the arrangements stay fresh.

### Balls (spawned)
| Ball | Behavior |
| --- | --- |
| **Standard** | Defined by color + size (S/M/L). The bread and butter. |
| **Heavy** | Low bounce, high mass — plows straight through deflections. |
| **Bouncy** | High restitution — ricochets energetically. |
| **Splitter** | Breaks into two small balls on a hard hit. |
| **Glass** | Fragile, high value — must avoid hard impacts. |
| **Crystal / Wild** | Matches **any** bucket. Usually a paid consumable; occasionally spawns. |

### Static terrain (not adjustable)
Pegs (round bumpers), bumpers (active kickers), funnels, fixed ramps/wedges, walls,
and the floor (dead zone).

### Player-adjustable
| Object | Interaction |
| --- | --- |
| **Rotatable ramp / wedge** | Drag to rotate (coarse-snap angles). |
| **Resizable sieve / hole** | Pinch/drag to resize → routes by ball size. **Signature.** |
| **Sliding gate / lane-switcher** | Slide along a track to open/close a path. |
| **Draggable paddle / deflector** | Drag left↔right for active saves. |
| **Nudgeable peg** *(evaluate)* | Tap for a small impulse. |

### Targets
Colored **buckets** (sized/valued/positioned), **moving buckets** (later levels),
**multiplier bucket** (×2/×3 zone), and **drain / void** (loses the ball; teaches
routing discipline).

### Field modifiers (later levels, for spice)
Fans / air-jets (push sideways), conveyor belts, magnets (pull matching color — also
buyable as an upgrade), gravity wells, sticky zones, teleport pipes.

### Generation approach
Each level = a **template** (e.g. *central sieve column*, *twin funnels*, *zig-zag ramp
ladder*, *bucket gauntlet*) + a **modifier budget** that scales with level number.
Seeded RNG fills colors/sizes/positions within designer-set constraints, and a cheap
**solvability check** (heuristic or sample-ball simulation) guarantees the goal is
reachable **before** the board is shown. This is what keeps boards fresh, fair, and
familiar at once.

---

## F. Economy & upgrades

### Per-run shop (spend **Cash** between levels; lost on death)
- **Crystal / Wild ball** — drops into any bucket as a match (1–3 charges).
- **Slow-mo** — slows the drop phase for one level.
- **+Time** — extends the drop phase.
- **Extra ball wave** — more balls = more income this level.
- **Magnet (matching-color pull)** — gently steers right-color balls toward buckets.
- **Wider / bonus bucket** — temporarily enlarges or value-boosts a bucket.
- **Extra adjustable tool** — add a paddle or gate to a level.
- **Re-roll board / preview test balls** — utility buys.

### Permanent meta-tree (spend **Meta** between runs)
- Start runs with +1 crystal charge / bonus starting Cash.
- Unlock new object types or templates into the generation pool.
- Improve the surplus→Meta conversion rate.
- Cosmetic ball/bucket skins (retention only, **never pay-to-win**).
- Quality-of-life: longer base study time, faster default game speed, extra starting
  tool slot.

> **Balancing note:** the goal-scaling curve, payout ranges, surplus targets, and
> meta-conversion % are all **playtest-tuned placeholders** until the M0/M3 prototypes
> tell us what actually feels fair.

---

## G. Levels, difficulty & failure

- **Goal curve:** gentle for ~levels 1–3 (teach by winning), then rising thresholds.
- **Difficulty levers, ranked by harshness** (introduce **one at a time**, each with a
  named tutorial beat): more colors → decoy/penalty buckets → smaller & faster targets
  → moving buckets → field modifiers (fans/conveyors) → fewer player tools or less time.
- **Failure:** miss the goal → run ends → results screen (levels cleared, lifetime
  cash, Meta earned) → meta-shop → fresh run. A single optional "continue/revive" is
  **flagged for later** as a possible mechanic/monetization hook, not core.

---

## H. Controls & UX (portrait, one-thumb)

- **Aspect:** portrait 9:16 → 9:19.5. All interactables in the **lower ~2/3** thumb
  zone; spawn/preview up top; HUD (goal, current cash, timer, tool buttons) along the
  bottom edge.
- **Gesture map:** **drag-rotate** (ramps), **pinch / drag-resize** (sieves), **slide**
  (gates), **drag** (paddle), **tap** (nudge/activate, buttons). Gestures must not
  conflict with OS edge-swipes.
- **Feedback:** haptics on bucket-match and near-miss; reduce-motion and
  left-hand-mirror options.

---

*See [`02-tech-plan.md`](02-tech-plan.md) for how this is built, and
[`03-roadmap.md`](03-roadmap.md) for the order we build it in.*
