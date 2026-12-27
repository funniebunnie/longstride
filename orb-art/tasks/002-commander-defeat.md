# Commander defeat v2 — face down

Read orb-art/AGENTS.md. V1 was rejected. The standing bowed pose reads as sad. Pause inventory work. Make one review still of the final frame only. Do not animate or deploy.

## Art direction

On a dungeon floor, the Commander lies completely prone and motionless. Show him from a slightly elevated three-quarter view. Head near foreground right, boots trailing left. Chest, belly and cheek rest on the ground, face turned down and mostly hidden. Arms limp, legs extended. Shield lies flat beside the shield arm, sun emblem visible. Cape settles over his back, gold trim only at the hem. Keep his recognizable crown, orange beard peeking out, armor, proportions, colors and illustrated chibi linework. No gore, text, stars, kneeling, propped elbows, standing or floating limbs. Allow enough space for the horizontal silhouette. Check readability at 96px without effects.

## Real local generation test

Use the same clean original Commander idle reference as v1, never the v1 render. Generate a fresh pose using reference-conditioned diffusion in local ComfyUI. A simple original prone silhouette guide is fine. No rotating or slicing the existing sprite, stretching, mesh warps, compositing body parts or interpolation. Use a plain contrasting background for review. Prioritize pose and identity over alpha cleanup.

Use an installed suitable model if available. Otherwise choose a modest compatible model from its official source with terms permitting commercial game art. Check available disk space. Limit new downloads to 8 GB total, safe weight formats only. If blocked, report the exact model, size and blocker. Keep local only, no paid services, driver changes, arbitrary third-party nodes or bulk runs. Try up to three stills at modest resolution, one at a time. Verify real denoising ran on the AMD GPU. Stop if unstable. If none succeeds, report why instead of faking a result.

## Handoff

Push only a compact review comparison (original versus candidates at full and gameplay size), sanitized reusable workflow JSON, review info.json and short report under orb-art/exports/commander/defeat/v2/ on dungeon-orbs-art. Preserve v1. Include model source and terms link, seeds, settings, elapsed time, peak VRAM if available and visible defects. No weights, standalone sources, secrets, personal paths or production strip. Return the commit ID and show the comparison in the local session. Wait for owner approval before further poses.