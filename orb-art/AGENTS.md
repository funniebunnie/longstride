# Dungeon Orbs art handoff

This branch exchanges art with the gameplay project. The hosted game has separate source. Work under orb-art only. Keep local source art and model weights outside Git. Never commit credentials, personal paths, or licensed material you lack permission to share.

## Current queue

1. Inventory existing outputs before generating. Compare the original Higgsfield clips and final strips for Gale King, Magma Wyrm, Mender, Warden, Weaver and Dunestinger. Review the mint matte at the edges and the idle to attack transition. Check Rift King v3 for chest artifacts and missing rocks. Leave the approved hero idles intact.
2. Check for newer approved strips for Duskfang, Gloomcap, Voltbat and Shardeye. Preserve their current in-game art unless an approved replacement exists.
3. Next motion test is one Commander defeat pose. Use his existing armor, shield, crown and cape trim. Show a bowed head and lowered shield. Submit a preview before extending to the other hunters. No paid generation without the owner's request.

## Delivery

- Use lowercase game keys. Examples are commander, skylark, shifter, duelist, tempest, riftking, magmawyrm, frostreaper.
- Store deliverables in orb-art/exports/<key>/<motion>/v<number>/ with strip.webp, preview.gif and info.json. Never overwrite a prior version. Limit each preview to a few MB.
- The JSON fields are key, motion, version, frames, cellPx, fps, loop, baselineY, status, source and notes. Use status review until the owner explicitly approves it.
- Idle format is one horizontal transparent WebP strip, 36 cells of 256 × 256, 12 fps, 3 seconds. Play 1 through 36 directly back to 1. Keep the feet near row 245 unless airborne. No mirrored playback, duplicate closing frame, stretching, mesh animation or blended frames. Use consistent character scale, lighting, proportions and weapon hands.
- Check alpha on light and dark backgrounds and inspect the loop at game size. When repairing an artifact, restart from the clean original source. Keep attack, idle, flinch and defeat separate.
- Commit only selected exports to dungeon-orbs-art when authorized. Send the commit ID and list of ready paths to the gameplay thread. Do not merge this branch into gh-pages or deploy anything from it.
