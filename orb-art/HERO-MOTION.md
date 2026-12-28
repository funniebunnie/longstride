# Dungeon Orbs developer handoffs

Before integrating a hero or releasing gameplay changes, check this file and the game source's `HERO-MOTION.md` under Hunter patch notes. Add dated hero entries for approved mechanic changes, separate proposals from approved changes and record how each was tested. Keep game code and source assets out of this art-branch log.

## Hunter patch notes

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
