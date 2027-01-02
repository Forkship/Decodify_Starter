# Chapter 5 artwork and audio provenance — 30 December 2026

Mode: built-in image editor/generator, using the owner's explicit permission to supply the private cat/human references for derived artwork. These are painted 2D pose atlases, not rigged 3D models or untouched photographs. Public likeness/release permission remains separate. Original photographs and full PNG masters stay outside the production import graph. No previous approved art was replaced.

Generated originals are retained under `C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/`. Selected masters are copied into this ignored asset-sources directory. Runtime exports are in `src/khadok/art/`.

| Runtime export | Selected master / generated source | Production brief |
| --- | --- | --- |
| `lady-don-v1.webp`, 2880×800, six 480×800 poses | `lady-don-v1-master.png`; `exec-05f38691-a47a-40d3-81fd-bbd08d8c01b7.png` | Owner's mother reference: recognizable face, black hijab/abaya, sandals/watch, straw jharu. Full-body standing, anticipation, low sweep, overhead swing, fish-deflect reaction and healthy surprised mist reaction. Transparent, aligned feet, warm painted realism, no injuries. |
| `tuktuki-v2.webp`, 2304×240, six 384×240 poses | `tuktuki-v2-master.png`; `exec-c7a19918-dab2-4102-9340-d3b528e2e203.png` | Orange tabby head/back/tail with white chest, muzzle, belly and legs, pink nose and green eyes, matching the three owner-supplied cat angles. Stand/walk/run/crouch/paw-bat/look-back. Cleanly separated poses, no collar/clothes. |
| `kitchen-v1.webp`, 1672×941 | `kitchen-v1-master.png`; `exec-49089358-085c-41c2-885a-0dc45dd499e2.png` | Original side-view Bangladeshi home kitchen in the established warm style: green window grille, spices and cooking utensils, open fridge with chicken, right-hand wooden door and stair route. Empty of characters; readable level floor. |
| `rooftop-v1.webp`, 1672×941 | `rooftop-v1-master.png`; `exec-5d6a8fb8-8c1c-4fe6-8dbb-77dd95be60be.png` | Original empty Dhaka rooftop at sunset, plants, gamcha, stair access and water tanks. Remove the cats accidentally baked into the first draft; all playable cats must be separate sprites. |

The initial Tuktuki wide-strip draft (`exec-ec5e459a-9267-4e65-b7fe-e31a047defb4.png`, retained as `tuktuki-v1-master.png` / `tuktuki-v1.webp`) was rejected for runtime use because neighboring poses overlapped crop boundaries. V2 uses the inspected transparent gutters and one shared scale/foot baseline. The intermediate v2 sheet is `exec-384e1270-f8ac-4ca7-8d04-f538fbad2246.png`. `scripts/export-kitchen-art.mjs` and `scripts/export-tuktuki-v2.mjs` only copy, crop, align, resize and encode generated masters. V2's alpha check reports 74.77% transparent pixels; no photographic background is imported.

## Exact Tuktuki v2 edit prompts

> Edit this game sprite reference into a clean six-pose sprite sheet. Preserve exactly this orange and white female cat Tuktuki's face, realistic furry painted game style, orange tabby back/head/tail and white chest muzzle belly legs, pink nose and green eyes. No collar or clothes. CRITICAL layout: THREE EQUAL COLUMNS by TWO EQUAL ROWS, six roomy separate cells on actual transparent background. Generous transparent margins on every side of each whole cat, no overlap whatsoever between cells, every tail and paw fully inside its cell. Same anatomical size and consistent right-facing side-view camera. Top row: calm standing with raised tail; walking; running stretched forward. Bottom row: low crouch; one front paw batting forward playfully (spray toss animation); standing looking back over shoulder. Each cell contains exactly one complete cat only, no stray fragments, no text, no grid lines, no background, no shadows. Production-quality clean alpha edges, crisp natural fur. Rearrange and improve spacing; do not redesign the cat.

Follow-up, transparent_background=true:

> Remove the entire brown/gray background from this six-cat sprite sheet. Actual fully transparent alpha background, no colored field, no checkerboard, no shadow. Keep all six cats unchanged in their positions and expressions, three columns two rows; preserve every fur edge, tail and paw. Each cat should be an isolated cutout floating on transparent pixels. No other changes. This is a background removal edit for a game sprite texture.

The table preserves the earlier production briefs; it does not claim those summaries are verbatim initial prompts.

## Audio

No new music was fetched or reconstructed. Chapter 5 reuses the owner's supplied `alex-morgan-battle-boss-fight-game-music-583276.mp3` as the arena track and `maksymmalko-pets-sweet-cat-dog-animals-music-249668.mp3` as the journey track through the existing `CampaignMusic` singleton. Source files remain `src/khadok/audio/boss-battle-user.mp3` and `journey-pets-user.mp3`. Existing modest gains, bass filtering, compressor, crossfade, pause and mute handling are preserved. Existing original interaction/chime effects support broom cues, fish, rescue and Vanish. This pass adds written dialogue, not newly recorded speech. Distribution rights require the existing publication review.

## Smoke-rescue reaction atlas ? 31 December 2026

Runtime: src/khadok/art/lady-don-smoke.png, 1254 by 1254, four 627-square cells with transparent background. Source: C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/exec-ec0a74a9-ac8a-40fb-8c88-bfd6f9215779.png. Uses the owner-authorized supplied black/orange outfit likeness. Poses: startled, shielding eyes, coughing, searching. Derived painted 2D artwork; no claim of a rigged 3D model or untouched photograph. Existing art files are preserved.
