# Dungeon Orbs developer handoffs

Before integrating a hero or releasing gameplay changes, check this file and the game source's `HERO-MOTION.md` under Hunter patch notes. Add dated hero entries for approved mechanic changes, separate proposals from approved changes and record how each was tested. Keep game code and source assets out of this art-branch log.

## Hunter patch notes

### 2026-12-30 · Tempest (4) · All 17 animations approved

**Please integrate in the next game playtest and View All Animations.** The owner approved the complete redraw after the timing and barrier fixes. The pack, checklist and test are in the separate Dungeon Orbs game source at `art/tempest/approved-v2/`, starting with source revision `325552c`. See the new entry in the game's `HERO-MOTION.md`. The older V7 visuals and frame cutoffs below are superseded. Keep current gameplay rules.

- Use the approved rear idle, Strike 1–3, Storm 1–3, Six Strikes, Six Storms, Chain Lightning, Skyfall, Guard, Block, Flinch, Entrance, Victory and Defeat. Each spell starts at the orb. Shorter combos have their own recoveries.
- Strike 3 lasts 1,700 ms at 1×. The final charge runs from 770 to 1,150 ms. Impacts land at 340, 690 and 1,270 ms. Use the per-move timings for the other casts.
- The round barrier must clear both boots during Guard and Block, including impact and fade. Keep the hero hidden during the puzzle and hold the victory pose through the transition.
- The eight sheets and 434 sampled frames matched the approved review. Integration and in-game checks are pending. Verify the shared renderer, targeting, partial Guard, reduced motion and victory on phones. Reply on [issue #1](https://github.com/funniebunnie/longstride/issues/1) with the tested game build and any remaining differences.

### 2026-12-28 · Tempest (4) · V7 locked

**Developer action required.** Review the main game against the approved V7 player and close the gaps below. Keep the original idle. All 12 moves are approved, including the optional entrance. This revision changes combat presentation only. No balance changes were approved.

| Trigger | Expected behavior |
| --- | --- |
| Movement and Squall | Start from the last landing or the top or bottom row. Squall still costs 4 Energy and converts Silver to Storm. |
| Sword | Cast from the current position. One strike per earned group. Palm, sweep and lift hit on frames 11, 21 and 32. A group of six or more uses one forward beam at 29. |
| Storm | Small bolts fall on all living enemies at 17. No outgoing orb. Six or more use the airborne vortex at 30. |
| Skyfall | Each full same-color five-cell column adds 4 damage to every enemy. Complete the portrait before casting. Show a gold pillar on every living enemy at 49. Count each bonus once. |
| Chain Lightning | For N Diamonds, hit the selected target for N and each other living enemy for N−1. Jump at frames 17, 23 and 29 as applicable. |
| Guard | Use the clean round barrier without orbiting dashes or a floor ring. Show actual accumulated Guard. Pulse the existing barrier on impact, deduct absorption and pass overflow to HP. Clear on depletion or turn end. |
| Defeat and victory | Collapse in place from rear stance, staggered legs, orb rolls upscreen. Hold until revive or defeat UI. Turn and smile on victory. Keep the gold cuffs and left-hand orb. |

**Integration check.** All five runtime files in `dist/tempest-v7/` matched the locked package byte for byte during review. The renderer is served as `tempest.js`. The pack is registered in `dist/stage.js`. The 643-frame stage test passed, including retargeting, damage, revives and checkpoints. Those checks do not establish visual parity in the published game.

- [ ] Check short combos at normal speed. The one- and two-hit limits of 18 and 29 frames can show the next projectile starting at 16 or 27. Suppress unearned casts and return to ready without adding hits.
- [ ] Check a six-Storm group and a full column on the same turn. The current last-wave selection prioritizes Skyfall. Confirm both rewards read clearly without applying bonus damage twice.
- [ ] Verify off-center targets, one to three enemies, two successive blocks, partial Guard, fast forward, reduced motion, defeat, revival and victory on small and tall phones.
- [ ] Report what was incorporated, remaining differences and the tested game revision in the developer issue.

Timings use zero-based frames at 24 fps. The gameplay engine owns damage and Guard. Reference files in the project owner's Library are `Tempest-V7-Locked.zip` and `Tempest-Moves-V7.html`.

### 2026-12-28 · Shifter (2) · V10 locked

All 12 motion previews are available in the project owner's Library. Use `Shifter-Full-Review-V10.html` and `Shifter-V10-Locked.zip`. The locked archive includes the preview renderer, approved HTML, artwork and developer notes. SHA-256 `9f52b2d56b82894796d0795038c9496897dd1097351fa7c1762bf236b7c13081`. Keep the approved idle. All 12 animations and the existing idle are approved. A stage adapter is still required.

- New art for Six-Sword, Guard, Block, taking damage, entrance, victory and defeat. The two flanking blows and descending kick in Six-Sword are choreography for one enhanced attack. Do not award three additional attacks. Storm throws one green-accented kunai per living target. Six-Storm launches the volley from a single point.
- **Pending gameplay change — Phantom.** If the old flat bonus remains, replace it with a five-combo activation, including cascades. Resolve the full board before attacking. Show her portrait once, then echo every Sword and Storm attack, including enhanced attacks, at 50% for the turn. The cyan shadow follows five frames later at 30 fps. Echoes cannot recursively trigger. Confirm rounding and retargeting before release. Update the passive description, hint estimates and combat accounting together.
- **Verify existing Shadow Illusion V4 in the target build.** Keep this diamond technique separate from Phantom. One violet decoy per diamond group absorbs up to 3 on one incoming hit before Guard, then the fox retaliates for group size + 2. Unused decoys expire. Preserve the centered attack, badge and V4 timing. The player demonstrates one group at a time.
- V10 review checks used a Node canvas harness, 14 selections and 4,258 rendered frames across variants. Outstanding game checks include four versus five combos, a fifth combo via cascade, mixed Sword and Storm, death between attack and echo, multiple diamonds, partial Guard, reduced motion and mobile layout. No gameplay files changed in this handoff.

- Cast three paper seals on Guard gain. Hold the blue ward until contact, preserve leftover Guard and flinch once on overflow. No free dodge or retaliation. Keep the planted hit reaction, faster defeat, approved entrance and lower in-place clockwise victory twirl with a held wink. See `Dungeon-Orbs-Shifter-V10-Handoff.md` for timings. Check the active game branch and record integration and test results in the game developer log.

### 2026-12-28 · Skylark (1) · V12 locked

**Developer action required.** Replace V8 including provisional Guard. The owner approved the V12 art and requested all changes be handed to development. The owner's ChatGPT Library contains `Skylark-V12-Locked.zip` and `Dungeon-Orbs-Skylark-V12-Handoff.md`. Read the package DEVELOPER.md. SHA-256 of ZIP `937b233ee322dd5efcb6324ffdee67060a82748fb2841729cc8ee40a9d2dbe85`. Includes a tested patch against v80 (9fa924d), 96 transparent cels, dist/sky12 adapter, original idle, approved HTML and checks. Apply in the game development checkout, preserve concurrent hero edits and record in the game's HERO-MOTION.md and DEVELOPER.md.

- Start on any playable orb. Eagle Eye costs 3 Energy, shows up to six swaps, keeps the whole route visible and uses no ordinary hint. Keep full opening charge and no charge on failure.
- Replace Prismatic Strike with Helping Hand. Three distinct matched colors including cascades give +2 Guard and +1 Energy once per turn. No tier damage or stacking.
- Barrage uses one returning blue spear per Diamond group. First hit 4, then 2 each, cycling from the selected enemy through survivors. N hits total 2N+2. Check stage, fallback, solver and puzzles.
- Preserve thrust combo and enhanced attacks, planted wing Guard with inward blue particles, feathers on Block only, hurt, entrance, forward spear drop on defeat and corrected front buckles on Victory. Portrait included, automatic trigger undecided.
- Local tests passed on the patched checkout for stage, rendering, passive and hint, puzzles, smoke, routes, relics and tutorial. No deployment. Check cold load, 1–3 enemies, Guard overflow, fast forward, reduced motion, route visibility and both screen sizes before release. Report tested revision and outstanding differences.
