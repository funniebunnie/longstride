# Commander defeat v2 • review only

**C is the strongest at 96 px.** His cheek rests on the floor and the crown, orange beard, near glove and sun shield separate clearly. The torso is longer than the idle, the far arm is mostly hidden and the crown lacks the original central sunburst. The floor is deliberately plain. No alpha pass, animation or production export.

| Still | Seed | Denoise | Elapsed | Sampled peak VRAM | Read at 96 px |
| --- | ---: | ---: | ---: | ---: | --- |
| A | 604121 | 0.67 | 301.443 s | 7.26 GiB | Clear collapse, missing crown, cape covers legs |
| B | 604122 | 0.585 | 29.117 s | 5.88 GiB | Clear crown, raised toes and indistinct hands |
| C | 604123 | 0.63 | 29.060 s | 5.94 GiB | Best pose and identity, shield close to hand |

## Local run

ComfyUI 0.50.0 on Windows 10, Radeon RX 6700 XT 12 GB, native ROCm 7.13, PyTorch 2.9.1 FP16. The server loaded Anima on the Radeon and logged 28/28 KSampler steps for each still. Windows recorded GPU activity for the server process during A. The MIOpen grouped-convolution library warning did not prevent completion. A includes cold model load and kernel setup. Times span server execution. Device-wide VRAM uses total minus free sampled about every 0.8 s and can miss brief peaks.

[CircleStone Anima Aesthetic v1.1](https://huggingface.co/circlestone-labs/Anima/blob/main/split_files/diffusion_models/anima-aesthetic-v1.1.safetensors) with Qwen 3 0.6B Base and Qwen Image VAE. All three SafeTensors were already local. No downloads or paid services. The [model card](https://huggingface.co/circlestone-labs/Anima#license) permits generated game assets under its output policy. The [model license](https://huggingface.co/circlestone-labs/Anima/blob/main/LICENSE.md) restricts commercial use of the model itself.

## Reuse

Open workflow.json in local ComfyUI. C is selected. Keep commander-idle.png (the clean 256 px first idle cell) and commander-prone-c.png (an original flat 640 × 384 color guide) in the local input folder. Both inputs remain local. Other guide names and exact prompts are in info.json.

Native nodes encode the intact reference on the left and the drawn guide on the right together at 1024 × 384. A latent mask protects the reference during image-to-image diffusion. Only the right 640 × 384 is saved. Euler, simple schedule, CFG 4.4, 28 steps, batch one. No v1 pixels or rearranged sprite parts were used.
