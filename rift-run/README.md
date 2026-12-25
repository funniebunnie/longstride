# Longstride · Rift Run

This folder contains the standalone five-hunter build. The original Longstride game lives at the repository root. From the root, run `python3 -m http.server 8080` and open http://localhost:8080/rift-run/ . Audio needs HTTP and unlocks on the first board gesture.

## Graphics handoff

The character art is on `rift-run-art`, which starts from `codex/rift-run` and leaves the rules alone. Start with the files inside `rift-run/`.

- **art/** holds the pictures. Each monster has four drawings, `<monster>-idle1`, `-attack1`, `-hurt1` and `-die1` (`.webp`), facing the player, on a transparent background. Hunters are `hunter-<name>.webp` (320×400, head and chest). Places are `bg-<place>.webp`.
- **art.js** lists each monster's picture sizes, picks the place for each hunt, and draws the orbs. The [width, height] numbers compare each pose with the standing height. `size` makes a monster smaller than the big ones, `lift` makes it fly, and `room` is its share of the row. The orb indices are 0 Strike, 1 Guard, 2 Storm, 3 Mana, 4 Time, 5 rock, 6 mine, 7 unused and 8 Echo.
- **rig.js** animates the monsters. `rigs` lists each monster's joints (head, chest, wings), glow colour, sparks and `flair`, the small moves it makes at random while waiting. `pose(i, 'attack' | 'hurt' | 'cast' | 'die', ms)` plays a move. Load it after art.js and before effects.js.
- **effects.js** handles floating damage labels, Strike slashes, Storm lightning, shield cards and incoming attacks.
- **style.css** controls the layout, board, cards and visual states. Keep the 6-column by 5-row board and the visible orb under the hunter. Test at 375 and 430 pixels wide.
- **game.js** owns scoring, hunter kits, timing, input, combat and audio. `enemies`, `attacksOf` and `healthOf` describe the monsters in the same order as `monsters` in art.js. `hunts` lists every fight, and each run draws one start and two choices per stage from it. Keep gameplay changes separate from art changes when possible.
- **index.html** loads art, effects and gameplay in order. Keep the WAV files beside it.

## Playtest

Select a hunter. Confirm that legal starting cells are visible, dragging swaps only adjacent horizontal or vertical orbs, and a 2×2 square alone never clears. Tap a charged ability before moving. Check that the timer stays idle, hazards remain and matches wait for a drag. Watch a cascade in Auto and Pause. Check damage labels with three enemies and confirm that Guard and HP are readable after impact.

The private playable build is deployed separately. A GitHub push does not automatically update that build.
