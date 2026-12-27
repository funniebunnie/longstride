# Commander defeat • v1 review

One transparent 256 × 256 key pose. The GIF shows the same pose over dark and light backgrounds at game size. The Commander bows his head, closes his eyes and lowers his shield. Review the shoulder and shield seams before approving. No animation or game-ready strip is included.

## Local test

ComfyUI 0.50.0 on Windows 10 ran on an AMD Radeon RX 6700 XT with 12 GB dedicated VRAM (12,272 MiB exposed). PyTorch 2.9.1 used native ROCm 7.13 / HIP, gfx1031. FP16 and FP32 GPU matrix checks matched CPU reference results.

The final workflow took 0.647 s on the server and 0.819 s from local submission through polling. Peak PyTorch allocation during the pose node was 9.00 MiB, with 10 MiB reserved. These counters exclude driver and desktop memory. This measures GPU compositing of the original art. No diffusion, video model, interpolation or paid service ran.

## Reuse

1. Copy `orb_pose.py` into ComfyUI's custom_nodes directory and enable only that module for this workflow. Restart ComfyUI if needed.
2. Follow `orb-art/REFERENCES.md` to extract the first 256 × 256 RGBA cell of the published `motion/commander-idle.webp`. Save it in the input folder as `commander-idle.png`. The older local hunter portrait depicts a different character.
3. Open `workflow.json` and queue once. Load Image supplies RGB and inverse alpha. Commander Defeat Pose uses a 24° bow and a 23 px shield drop. Save Image writes an RGBA PNG. The layer masks fit this exact reference.

## Source check

| Key | Matching local stills checked | Published idle | Newer approved strip |
| --- | ---: | ---: | --- |
| duskfang | 41 | 16 × 312 px cells | Not located |
| gloomcap | 35 | 12 × 256 px cells | Not located |
| voltbat | 30 | 12 × 256 px cells | Not located |
| shardeye | 32 | 12 × 256 px cells | Not located |

Counts include variants and other poses. The local idle1 files are single images. Keep the published art and all five approved hero idles unchanged.

Gale King, Magma Wyrm, Mender, Warden, Weaver and Dunestinger each have a published 36-cell idle. Samples show a thin light rim against dark backgrounds, especially on Gale King's feathers and Warden's armor. Original Higgsfield clips and matching attack sequences were not identified, so matte fidelity and transitions remain unverified. The published Rift King samples show a pulsing chest gem and floating rocks. Without a confirmed v3 master, missing rocks or chest artifacts cannot be ruled out.
