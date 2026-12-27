# Artwork reference for the local ComfyUI test

Use the published game assets as reference when original files are missing on the PC. Base URL https://longstride-rift-run.epiclute17.chatgpt.site/

Fetch only needed assets into a local cache outside this checkout. Verify image type and dimensions before use. For the first test take the first square cell of motion/commander-idle.webp if no larger master is available. Keep reference assets unchanged. Never send unpublished local files to online image tools.

## Version 50 paths

- motion/<key>-idle.webp for commander, duelist, shifter, skylark, tempest (36 frames)
- idle/<key>.webp for stonehide, gelmaw, foxfire, emberling, frostreaper, thornmaw, riftking, dunestinger, mender, warden, weaver, galeking and magmawyrm (36 frames)
- idle/<key>.webp for gloomcap, voltbat and shardeye (older 12-frame strips)
- motion/watch.png for duskfang (16 frames)
- still/<key>.webp for lightweight first poses of monsters only

Extract frames using the strip height as the cell width. The six conversions from Dunestinger, Mender, Warden, Weaver, Gale King and Magma Wyrm video are playtest assets. Compare with originals if available before replacing. Do not regenerate the whole set.

Report the GPU and backend, successful render or error, time, peak VRAM if measured, and workflow settings. Keep any exported ComfyUI workflow free of absolute paths, credentials, private metadata and embedded input data. Only push to the art branch.