# Reference and asset manifest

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
