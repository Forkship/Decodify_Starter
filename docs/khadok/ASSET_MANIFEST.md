# Reference and asset manifest

## Current continuous Part II contract — 30 December 2026

Runtime additions include runner-cats-v1 (eight rear gaits), runner-actions-v1 (four jump/crouch frames), runner-children-v1 (six poses), runner-tanim-v1, runner-helicopter-v1, runner-props-v1, **runner-day-0-v2 … runner-day-3-v2 / runner-night-0-v2 … runner-night-3-v2** (1672 × 941 each), and six actual staged Part I canvas memories. Supplied folk/street recordings join the unchanged journey/boss files. All 99 earlier art files and both earlier recordings remain byte-identical. Raw references/source masters stay outside runtime; the production privacy audit has no raw-photo matches. [Complete mappings](asset-sources/PART_02_PROVENANCE.md).

Earlier specifications and verification records below are historical where they conflict with this owner-authorized structure.


**28 December permission update:** the owner explicitly permitted the built-in image editor to use supplied cat/human photos for derived artwork in this local pass. Public likeness permissions remain separate. Current outputs, subject mapping and export dimensions are recorded in [identity art provenance](asset-sources/IDENTITY_ART_PROVENANCE.md). Raw references remain private and excluded from Git/build output. Earlier restrictions below apply where not superseded by this explicit permission.

Source filenames below refer to original uploads, not public paths. Keep raw files local and ignored by Git. Derive sanitized original art; obtain permission from people shown or use fictional stand-ins. Never retain ID cards, readable badges, exact home layouts, identifiable signs or location metadata in published game art. Do not upload unapproved reference photos to external generation services.

| Ref | Source | Observed visual features / use |
|---|---|---|
| CAT-A | original first collage | Orange-and-white cat, pink nose, white muzzle/paws/chest, pale ginger stripes, expressive ears. Tuktuki. |
| CAT-B | original second collage | Orange tabby, green collar and bell in several photos, ginger stripes, light muzzle. Mimo. |
| CAST-01 | image(1).webp | Owner-labeled Mota Ifti shirt/ID and close-up, four-person group (Saiful, Mota Ifti, Shaon Gondar, Tanim Chandu in owner-provided order), gray/white cat, family photo (owner labels seated Tanisha and hijab-wearing Queen Mother). No independent face matching. Use character costumes, silhouette, glasses, cloth patterns, omit ID and uninvolved individuals. |
| ENV-01 | image(2).webp | Burgundy patterned curtains, cream walls, brown seating and marbled tiles; neighborhood rooftops/construction texture; vivid green stair walls, pale stone steps and metal rails; brown marbled lift surround; patterned landing tiles; kitchen hanging pans, cabinets, window light. Separate into art kits, rearrange fictional geometry. |
| ENV-02 | image(1).png | Hazy low/high-rise city skyline, neutral afternoon light. Fantasy rooftop background, noninteractive distant buildings. |
| ENV-03 | image(3).webp | Brick courtyard, concrete colonnades, lit windows, paving grid, plants, evening lighting. Finale inspiration; remove institutional marks and recognizable passersby. |
| ENV-04 | image(2).png | Blue-hour lakeside, tree silhouettes, warm path lamps, palms, reflections, distant tower silhouette. Epilogue; genericize skyline and people. |
| ENV-05 | WhatsApp Video 2026-12-17 at 1.25.20 PM.mp4 | 6.23s portrait clip; sampled frames show a night street, rows of white streetlamps, wall/sidewalk, trees and cones, distant vehicles. Use for light rhythm, parallax and atmosphere; do not recreate route, use audio without clearance, or use the moving vehicle footage as gameplay. |

## Production tasks
1. Character turnaround (front, side, rear, 3/4) and palette board for both cats. Keep markings, collar, proportions, anchor and scale fixed; compare to references. Human NPCs stylized with approved likenesses only. Build simple test sprites before final art.
2. Sprite atlases: idle, walk/run, jump rise/fall/land, interact/meow, ability, surprise, carry, celebrate and duo-specific poses; start with 6–10 frames for loops, 3–6 for transitions. Transparent PNG atlas + JSON metadata. Consistent foot pivot; mirrored sprites only if asymmetrical markings allow. Review silhouette and small-screen legibility. Target 96–160 px character frame at reference display scale, confirm in slice.
3. Environment layers per chapter: distant background, midground architecture, gameplay surfaces, props, foreground, lighting overlay; WebP opaque images, PNG where alpha required. No collision inferred from art. Use modular tiles and repeating props without visible seams; maintain safe contrast.
4. Shared props: boxes, fish treats, slipper, bucket, flowerpot, toy, curtains, kitchen utensils, bowl, cartoon meat, clue icons, bus stop and stationary bus. Fantasy clouds/bounce pads for roof chapters. Ensure silhouettes match collision or clearly decorative.
5. UI: title/logo, portraits, ability icons, heart/life icons, tokens, objectives, pause, settings, results, level select; English/Bangla font with license; text rendered live, not baked into sprites.
6. Audio: two original meow palettes, UI feedback, footsteps, chapter ambience, score motifs, kitchen comedy, victory music. Use original or appropriately licensed audio; optional voice recordings with permission, subtitles always. No copied game soundtracks.
7. Export naming: `mimo_run_01.png`, `tuki_idle_01.png`, `env_stairs_bg_01.webp`, `prop_fish_01.png`. Store provenance/license/approval, atlas size, anchor, collision ID and usage in manifest. Public assets only after approval.

## Missing/optional
Street-level generic visual reference, Darwan Mama consented design, better side views of cats, bus design, approved character turnarounds and actual sprite frames, original sound recordings. Existing photos suffice for a placeholder vertical slice. No further private access details needed.

## Runner cinema follow-up

Runtime adds seven `runner-*-v3.webp` elevated chase plates, `runner-cats-v2.webp` (8×384×480) and `lady-don-run-v1.webp` (8×384×640). Original versions remain intact. The film separately imports approved market/lobby/stairs/lift/kitchen/rooftop art and actors, replacing the runtime `part-one-memory-*` screenshot imports. Original Bangla posters are font-rendered in-engine. Full source IDs, alpha checks and exact dimensions: [RUNNER_CINEMA_PROVENANCE.md](asset-sources/RUNNER_CINEMA_PROVENANCE.md).

## Straight-lane cats

`runner-cats-v3.webp` has eight 384×480 rear running cells; `runner-actions-v2.webp` has four 384×480 straight rear jump/crouch cells. Existing v1/v2 exports remain unchanged. Both are derived through the built-in editor from approved atlases under existing owner permission, with true-alpha checks and baseline alignment. `RooftopRest` adds native geometry/text over the approved rooftop image. See [source IDs and prompt set](asset-sources/LANE_ROOF_PROVENANCE.md).

## Final beach and fall reaction additions

- cox-reactions.png contains four generated matching paired-cat poses for the glance, playful pause and seated sunset. Runtime crops transparent padding and anchors feet to the beach. No external character models were fetched.
- mimo-fall.wav is a generated 2.5-second spoken reaction, requested as “ও বাবাগো! Oh my God!” It uses the effects mix, is debounced and does not control physics. The matching continuation remains local in boli-qa/mimo-fall.dat.
- Credit spelling is Ahnaf Chowdhury in both title credits and the beach sequence.

## Lady Don updated reference set

The actions, chase and reward sets derive from the user's latest face and embroidered-outfit reference. lady-don-actions-v2.png has six 512×512 cells. lady-don-run-v2.png has eight 384×512 cells. lady-don-reference-v2.png has two 887×887 cells. Alpha was checked at image corners and scenes were visually reviewed. Source generations remain preserved. Existing original artwork remains on disk.
