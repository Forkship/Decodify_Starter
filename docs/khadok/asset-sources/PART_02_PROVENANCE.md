# Part II local asset provenance — 30 December 2026

Mode: built-in `image_gen` editing/generation under the owner's existing permission to use supplied cat/human references for derived art. The owner separately confirmed guardian authorization for Shehzad Chotu, Sayhan and Babushka on this turn. These are painted 2D sprites and perspective plates, not rigged 3D models or untouched photographs. Public release remains subject to owner review and the existing publication/rights record.

Generated originals remain under `C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/`. Copied masters in this ignored directory stay outside runtime. `scripts/export-part-two-art.mjs` performs only crop/bounds alignment, scaling and metadata-free WebP encoding. Each previous approved art file is retained.

| Export | Generated source | Reference / production prompt summary |
|---|---|---|
| runner-cats-v1, 3072×480, eight 384×480 cells | exec-53bbb40d-f229-4e13-b4cd-87392f4049ec.png | Approved Mimo and Tuktuki atlases supplied as references. Four rear-view natural quadrupedal running frames per cat, preserving ginger stripes/green collar/bell versus orange-white coat/no collar, consistent anatomy and warm light, transparent equal cells. |
| runner-actions-v1, 1536×480 | exec-60a5723a-6b36-4957-9dbb-8aece03f8b87.png | The new rear atlas as identity reference. Mimo jump/crouch and Tuktuki jump/crouch, bent/tucked anatomical legs, full bodies, generous alpha margins, no flattening of a standing sprite. |
| runner-children-v1, 2304×640 | exec-2fd9071c-13fa-4ad8-978a-ff64f6f187e0.png | Three guardian-authorized child photos. Matching faces, Shehzad teal shirt/short hair, Sayhan mint shirt/swept hair, Babushka pigtails/checked dress/black vest. Wave and playful sideways-step poses, respectful smiling expressions, no harm or weapon. Inspected row gutter at 59.5% source height. |
| runner-tanim-v1, 640×640 | exec-7df0f991-2e92-4415-9322-7251bc9dccd9.png | Owner-labeled Tanim subject in the existing group reference, guided by the new black-shirt reference's glasses, beard, short curly hair and broad smile. Original green/brass/maroon tom-tom, floral decoration, seated friendly driver, no crash or injury. The current source file reference is the existing group crop; final likeness remains for owner review. |
| runner-helicopter-v1, 640×640 | exec-e4ed70f7-d50b-47f7-942e-404a81a121d2.png | Original rounded teal/brass craft, amber lamps, front three-quarter view, detailed skids/canopy, fictional goggled orange-suited pilot. No actual helicopter-antagonist photo was attached; no real-person/historical claim. No weapon. Main rotor blades are drawn/animated separately. |
| runner-day-v1-0…3, native plate crops | exec-a3361efb-d871-4175-9599-bd2bb84a7501.png | Owner's neighborhood reference and approved kitchen art guide material/light. Four empty central-perspective fantasy pedestrian scenes: rooftop garden, residential lane, market, urban avenue. No copied actual route, active road stunt or baked characters. |
| runner-night-v1-0…3, native plate crops | exec-6a9de99b-906e-4fbf-a4f8-abbd7f3b9b7c.png | Owner video frame for lamps/coastal atmosphere and approved rooftop palette. Waterfront with distant decorative port skyline, rainy neighborhood, night promenade and final courtyard. No real restricted-access map or traffic route. |
| runner-props-v1, 3072×384 | exec-a547d35e-ff43-4ea0-94f5-297a9193dcc0.png | Eight original textured props: toy crate, cloth arch, Echo bell gate, magical seal cart, soft star foam, silver/orange fish, shared roast chicken platter, decorative cargo. Actual alpha edit of exec-b405af6e-0a6d-4615-91ce-414e2ee0ead9.png, removing white field/shadows while preserving all objects. |
| part-one-memory-01…06 | actual local Phaser canvas captures | Chronological approved game scenes: Saiful, lobby, Shaon, Skeleton Tanisha, kitchen rescue and reunion. `scripts/capture-part-one-memories.mjs` uses isolated earned-state staging and actual game rendering, not regenerated mock-ups. No claim that a staged capture is a normal playthrough. |

Prompts consistently required complete isolated objects, stable ground anchors, clean alpha, natural lighting and identity preservation. Full exact tool prompts remain in the session; the table is an accurate production summary, not a claim of verbatim prompt transcription. Alpha checks reject an opaque master; the first white-background prop draft failed that check and was edited through the built-in image editor before export.

## Full-resolution environment revision

The initial atlas panels were visibly softer than the approved Part I plates on a desktop display. Each was independently refined with the built-in editor into a native **1672 × 941** scene, preserving the same composition, central vanishing point and empty gameplay path. The v1 files remain preserved. Runtime uses the eight `runner-day-0-v2` … `runner-day-3-v2` / `runner-night-0-v2` … `runner-night-3-v2` WebPs. `scripts/export-runner-plates-v2.mjs` performs metadata-free encoding at native size; it does not synthesize or upscale pixel detail programmatically.

| Environment | Generated master ID |
|---|---|
| Rooftop | exec-1ad478fa-25cd-4dc9-995f-f5228474e745.png |
| Residential | exec-fe0100df-3c37-4c89-af3f-d93be0a7ab7e.png |
| Market | exec-fc0be81e-b060-4bf7-8a81-9fcca43dd1bc.png |
| Avenue | exec-2e47bdfe-a139-41b4-8720-1219c2be6a72.png |
| Harbour | exec-724d5d68-c0f2-4fe1-aa34-3fdab39f4f17.png |
| Rain | exec-ccbb68f5-38e4-4206-9429-5e97805db3e2.png |
| Night | exec-73d79939-75cc-4a59-b130-ec7ac6aa116f.png |
| Courtyard | exec-7dacd1ce-8ab4-4bf7-954f-6601c9725f4c.png |

Common refinement instructions: preserve the supplied plate's exact perspective, central vanishing point, clear foreground path, architecture, location identity, foliage and time of day; repaint with clean fine material detail and the established warm illustrated realism; no baked characters, obstructing objects, text, UI or borders. Requested landscape 2048 × 1152, actual returned native dimensions 1672 × 941. All eight returned scenes were visually inspected. Exact exports are recorded in `part-two-qa/plate-exports.json`.

## Supplied recordings — source notes

`F:/DOWNLOADS/desifreemusic-traditional-folk-nostalgia-background-music-for-documentary-521277.mp3` is copied directly as `src/khadok/audio/part-one-folk-user.mp3`. `F:/DOWNLOADS/artissizm-street-beat-238010.mp3` is copied directly as `part-two-street-user.mp3`. No protected recording was fetched externally, no imitation track was generated, and no source recording is reconstructed. Existing user-supplied journey/boss tracks remain unchanged.

Measured source properties and quiet runtime gain/filter choices are recorded in `part-two-qa/supplied-audio-analysis.json` and PART_02_REPORT.md. The first folk lead-in is about 0.7 seconds; the street track uses its whole 63.869-second recording with a short gain envelope at each loop edge. Cross-theme ramps remain 650 ms. Original lightweight rotor/chime/interaction effects reuse the established procedural audio workflow. Publication rights and subjective listening acceptance remain separate from successful local playback.
