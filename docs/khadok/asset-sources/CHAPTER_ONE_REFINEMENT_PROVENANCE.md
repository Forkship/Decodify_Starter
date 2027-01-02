# Chapter 1 reference-led graphical refinement — 28 December 2026

The owner explicitly authorized the built-in image editor to use the supplied cat/human reference photographs for derived artwork. This pass uses that continuing permission. Private source photos remain ignored and outside the source/public asset graph; public likeness permission and owner art acceptance remain separate. No real-person voice was cloned or generated.

## New character masters

- Mimo: generated ID `exec-cd9ed894-b724-4339-90ed-e1f55eb0511a`. Inputs were the genuine owner-supplied Mimo collage and the prior pose sheet. Direction: same actual ginger cat, pale muzzle/nose blaze, olive eyes, green collar, coherent markings and feline anatomy; ten separate right-facing poses, 5×2 layout; idle variants, four walk phases, ascent, descent, long Pounce, landing. Request crisp warm fur, opaque interiors, clean alpha, safe padding, no backdrop/text/ground/companions, stable size/baseline. The 2172×724 raster is archived as `chapter-one-mimo-hd-master.png`.
- Saiful: generated ID `exec-66aad4e9-788a-4697-87c9-d9603933f04f`. Inputs were the owner-labeled group photo and previous body/portrait sheet. Use only the foreground/right subject previously selected by the owner labels; do not model other people. Direction: same short wavy hair/trimmed beard, blue-grey pinstriped rolled-sleeve shirt, charcoal trousers/sandals; six matched greet/explain/observe/mistake/encourage/celebrate poses, 3×2; warm left light, opaque detailed clothing, clean alpha, no cats, IDs, lanyards, text, background or floor. The 1086×1448 raster is archived as `chapter-one-saiful-hd-master.png`.

These are newly drawn/generated pose sheets using photo references, not enlarged copies of the previous runtime sprites and not exact photographic pixels. Fine markings/anatomy and likeness still need owner review. The six existing matching Saiful portraits are reused at their adequate 256px source size. No 3D mesh, armature, continuous facial animation or articulated tail rig is claimed.

## Export contract

`scripts/export-chapter-one-refinement.mjs` selects the largest connected alpha figure in each cell, removes disconnected exterior residue, makes near-opaque interior pixels opaque, preserves antialiased edges, packs with generous empty cell padding and a common scale/foot baseline, then encodes metadata-free WebP at quality 0.98. Source-to-export scales are about 0.755 for Mimo and 0.848 for Saiful; neither export claims to restore detail by upscaling. Runtime: `mimo-chapter-one-hd.webp`, ten 384×240 frames; `saiful-chapter-one-hd.webp`, six 320×640 frames. Display scales 0.20 and 0.18 retain their approximate previous world sizes; collision bodies are unchanged.

The same script re-encodes the existing street and yard source masters at native 2172×724 and quality 0.95 into `market-chapter-one-hd.webp` / `yard-chapter-one-hd.webp`. They render at the prior world dimensions, 1485×495 / 1503×501. Existing art and source masters remain as sibling files, including all Chapter 2 exports. No sharpening or reconstructed photographic detail is claimed.

The lower-route concrete is editable native Canvas code in `streetFoundation.ts`: one continuous, deterministic weathered masonry design, split into ≤2048px GPU textures and clipped to the existing solid spans. Existing redundant visual fill tiles are hidden; the separate physics bodies are never changed. New character atlases remain below 4096px wide, with padded transparent cells and linear texture sampling.

The source, runtime dimensions, compression sizes, estimated RGBA allocations and alpha coverage are measured in `../chapter-one-refinement-qa/asset-audit.json`. The live renderer audit records layer opacity, filtering, display scales, logical/CSS canvas dimensions and zoom. Chapter 2's implementation and art are verified against the pre-pass backup rather than regenerated.
