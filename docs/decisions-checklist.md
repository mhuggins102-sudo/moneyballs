# Moneyballs — Decisions Checklist

> A living tracker of every design decision that must be locked, with the **recommended
> choice** and current status. Update the Status column as decisions are confirmed or
> changed during prototyping. Detail for each lives in
> [`01-game-design.md`](01-game-design.md) (§ references below).

**Status legend:** ✅ Recommended (pending confirmation) · 🔬 Decide via playtest ·
🔒 Locked · 🤔 Open

| # | Decision | Recommended choice | Status | Ref |
| --- | --- | --- | --- | --- |
| 1 | **Physics model** | Matter.js rigid bodies; restitution ~0.4–0.6; capped velocity; fixed timestep; seeded RNG | ✅ | §C.1, tech §arch |
| 2 | **Degree of control** | Steerable, not piloted — player reshapes environment, never touches balls (except wild) | ✅ | §C.2 |
| 2a | **Adjustable objects** | Rotatable ramp, **resizable sieve (signature)**, sliding gate, draggable paddle | ✅ | §C.2, §E |
| 2b | **Tap-to-nudge pegs?** | Trial it; may add too much chaos | 🔬 | §C.2 |
| 3 | **Number of colors** | Start 3, scale to ~5 max | ✅ | §C.3 |
| 3a | **Color accessibility** | Color-blind-safe palette **+ shape/icon** on every ball & bucket | ✅ | §C.3, §H |
| 3b | **Wrong-color payout** | 0 (recommended); small partial is a playtest toggle | 🔬 | §C.3 |
| 3c | **Negative money?** | No, by default; penalty buckets reserved as optional hard modifier | ✅ | §C.3 |
| 4 | **Ball attributes** | color, **size (S/M/L)**, value, mass/bounce, special tags | ✅ | §C.4, §E |
| 4a | **Special balls** | wild/crystal, heavy, bouncy, splitter, glass | ✅ | §E |
| 5 | **Bucket attributes** | color, width, position, value, multiplier flag; moving buckets later | ✅ | §C.5, §E |
| 6 | **Goal / scoring** | goal ≈ f(ball count × avg value × match rate); target ~110–130% clear for skilled play | 🔬 | §C.6 |
| 7 | **Currencies** | Cash (in-run) + Meta (permanent); goal scaling outpaces cash (anti-inflation) | ✅ | §C.7, §F |
| 8 | **Per-run upgrades** | crystal ball, slow-mo, +time, extra wave, magnet, wider bucket, extra tool, re-roll | ✅ | §F |
| 8a | **Meta upgrades** | starting bonuses, unlock objects/templates, conversion rate, cosmetics, QoL | ✅ | §F |
| 9 | **Difficulty levers** | colors → decoys → smaller/faster → moving buckets → field modifiers → fewer tools/time; one at a time | ✅ | §C.9, §G |
| 9a | **Failure model** | Roguelike: miss goal → run ends → bank Meta → fresh run | 🔒 | §G |
| 9b | **Continue / revive?** | Flagged for later; not core | 🤔 | §G |
| 10 | **Study phase** | 60s cap, **Drop Now** skip, limited "preview test ball" | ✅ | §C.10, §B |
| 11 | **Session length** | ~3–7 min/run early, longer with skill | 🔬 | §C.11 |
| 12 | **Board variety** | Template-based procedural generation + modifier budget + **solvability check** | ✅ | §C.12, §E |
| 13 | **Ergonomics** | All interactables in lower 2/3 thumb zone (portrait) | ✅ | §C.13, §H |
| 14 | **Accessibility** | color-blind palette+icons, reduce-motion, haptics, hand-mirror, game-speed | ✅ | §C.14, §H |
| 15 | **Audio / juice** | combo-pitched coins, near-miss whoosh, splash, scaled shake, particles — first-class | ✅ | §C.15, §D |
| T1 | **Language** | TypeScript | 🔒 in use (M0) | tech §stack |
| T2 | **Renderer** | PixiJS v8 (Phaser fallback) | 🔒 integrated & builds (M0) | tech §stack |
| T3 | **Physics engine** | Matter.js (Rapier.js fallback) | 🔒 in use; velocity cap < geometry thickness to prevent tunneling | tech §stack |
| T4 | **Mobile packaging** | Capacitor + PWA | ✅ | tech §stack |
| T5 | **Preview/hosting** | Netlify | ✅ | tech §stack |
| T6 | **Title** | *Moneyballs* (working) | 🤔 | §A |

---

### How to use this file
- When a `✅`/`🔬` decision is confirmed in playtesting, flip it to `🔒` and note the
  date/result inline.
- If a decision changes, update the row and reflect it in `01-game-design.md`.
- Keep the `🔬` rows front-of-mind during M0–M3 — they're the ones the prototype exists
  to answer.
