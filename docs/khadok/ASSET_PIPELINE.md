# Asset pipeline

## Current production exports — 28 December 2026

Use `scripts/export-identity-art.mjs` followed by `scripts/export-clean-strips.mjs` to recreate the new sibling WebPs from archived generated masters. The scripts crop/pack/re-encode in browser Canvas, strip source metadata and align pose cells. Semantic artwork and alpha cleanup were performed with the built-in image editor under the owner's explicit photo-reference permission. Current menu/loading cover is `mimo-genuine-cover.webp`; bodies are `mimo-identity-atlas.webp`, `saiful-identity-body.webp`, `ifti-identity-body.webp` and `keeper-identity-body.webp`, with matched numbered portraits. Source masters remain outside the runtime graph. See [identity provenance](asset-sources/IDENTITY_ART_PROVENANCE.md). Earlier pipeline descriptions below are historical.

Blender, Bforartists and Godot were unavailable via PATH, and the standard Blender install directory was absent. FFmpeg was available. This milestone uses a 2D raster and Canvas atlas pipeline. It produced no 3D meshes, armatures or render passes. Installing an approved Blender build, obtaining orthogonal cat views and reviewing the owner-approved markings are prerequisites for a future rigged asset. Art and likeness approval are separate from tool availability.

## Produced assets

- `src/khadok/art/market-opening.webp` is the menu illustration and close-up source for the opening. The two framed compositions use the same original illustration.
- `src/khadok/art/market-elevation.webp` is a continuous street elevation. Phaser moves it over a bounded range rather than tiling the edges.
- `src/khadok/streetArt.ts` is editable source for the eight-frame 80 × 60 Mimo atlas. The sprite presentation consumes the physics controller's frame index. Ground contact uses a separate ellipse.
- `docs/khadok/mimo-turnaround.webp` is a three-view development concept. It is outside the runtime build.
- `src/systems/Audio.ts` contains synthesized opening, rhythm and Echo Meow cues. No reference video audio or music was imported.

The built-in imagegen tool created original rasters from text descriptions. It received no private images. Full-resolution raster masters and exact prompts are recorded under [asset sources](asset-sources/README.md), outside Vite's production asset graph. FFmpeg stripped metadata, resized runtime plates to 1440 px width and encoded WebP at quality 82. Repeat with an approved master and `ffmpeg -i source.png -map_metadata -1 -vf scale=1440:-2 -c:v libwebp -quality 82 -compression_level 6 output.webp`. Verify size, color, composition, fallback behavior and private-name/hash exclusions after building.

Reuse the menu art contract, overlay styling, UI shot treatment, texture loader conventions and controller-driven sprite separation in future chapters. Keep chapter data and collision in level data. Consider separate sky, façade, foreground and prop plates for complex future scenes. Store consent and source attribution with each approved asset.
