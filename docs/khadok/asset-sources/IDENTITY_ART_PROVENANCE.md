# Chapters 1–2 identity artwork — 28 December 2026

Owner permission: “Allow the built-in image editor to use the supplied photos for derived artwork.” This supersedes the earlier local-only generation-input restriction for this task. It does not grant public-release likeness permission. Raw photos remain ignored under `.khadok-references/` and were not copied to `public/`, `src/` or this directory.

The built-in image editor generated the following raster masters. Runtime exports use browser Canvas for metadata-free WebP encoding, aligned cells and a shared foot baseline. These are authored/generated 2D pose atlases, not 3D meshes, rigs or untouched photographic cutouts. The new cover is a **photo-derived composite**, not a claim of exact source pixels.

| Master | Reference and direction | Runtime export |
|---|---|---|
| `identity-cover-master.png` | User's visible sleeping/box photos and genuine local Mimo references. Natural eyes-closed head/paw resting over an open brown/red box; realistic fur, green neighbourhood grille, veranda plants, warm side light, deep green negative space left; no baked text. | `mimo-genuine-cover.webp`, 1600×900 |
| `identity-mimo-master.png` / `identity-mimo-clean.png` | Genuine Mimo collage and recovered atlas. Pale ginger tabby, pale muzzle/blaze, olive eyes, green collar; ten separate idle/blink/walk/leap/fall/Pounce/landing poses. Cleanup requests preserve poses while removing background matte. | `mimo-identity-atlas.webp`, 10×128×80 |
| `identity-saiful-master.png` / `identity-saiful-clean.png` | Owner-labeled group photo, foreground/right man. Consistent blue-grey striped shirt, hair/beard, six matching full-body gestures and six expressions: greet, explain, observe, mistake, encourage, celebrate. Cleanup removes generated stray cats and exterior matte; no identity card or background. | `saiful-identity-body.webp`, 6×128×192; six 256px portraits |
| `identity-lobby-master.png` / `identity-lobby-clean.png` | Owner's Ifti close-up/outfit and prior fictional keeper. Ifti: curly hair, glasses, soft beard, navy-white check over black tee; no ID/lanyard. Keeper: grey moustache, olive shirt, ledger. Three matched body/portrait states each: attend/read, explain/write, approve/stamp. | `ifti-identity-body.webp`, `keeper-identity-body.webp`, each 3×128×192; three 256px portraits each |

Generated source IDs: cover `exec-e5237ec5-0507-4ff4-8059-7b71fb3d09ff`; Saiful `exec-f17e0949-81fd-43de-b691-4a1f943defbb`; Mimo `exec-eda8939d-a56c-4b89-9724-421e28e198fc`; lobby `exec-917cd7cd-0498-4973-86f2-b608d4d3b02e`; cleanup Saiful `exec-6f2fa970-627c-4ada-9624-4b57261278d1`, Mimo `exec-4afa5023-948e-4dab-9d52-2d12eeb8c196`, lobby `exec-baeeb856-4706-442d-b459-ac1fa82d0e22`.

Export scripts: `scripts/export-identity-art.mjs` followed by `scripts/export-clean-strips.mjs`. The first script extracts original master sheets (including portraits); the second replaces body strips with their cleaned versions. Do not run only the first script and ship the intermediate bodies. Exported images were inspected over the actual dark-green interface background; the isolated image viewer's transparency visualization is not baked into browser output.

Reference comparison was performed locally against the genuine cat collage, owner-labeled group image and Ifti close-up/outfit. Similarity is an artistic interpretation; no independent face identification, subject approval or full anatomical rig is claimed. Previous recovered runtime art remains preserved as sibling files, and unused imports are excluded from the production graph.
