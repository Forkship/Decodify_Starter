# Chapter 1 visual QA

<!-- chapter-one-refinement:start -->
## Current Chapter 1 refinement — 28 December 2026

Reference-led larger sprites, corrected linear sampling, native environment exports, varied lower masonry, the new exact credits hierarchy, taught rhythm, minimal HUD, four-action pause and sectioned functional settings are implemented. Chapter 2 is preserved and its direct/reload transition verified. Validation (two shipped maps, no warnings), TypeScript, **105 unit tests**, production build and identity/secret checks pass. All **54 Canvas browser cases** passed across verification: 4.0m full run (53 passed), plus 36.2s focused recheck (1 passed). The sole final-full-run failure was a transient Chapter 2 caption observation, corrected through native input pacing and rechecked with all assertions retained. An earlier complete run passed 54/54 before the final settings scroller correction. AUTO compatibility: **8/8 in 1.4m**.

[Current report, before/after evidence and option audit](CHAPTER_01_FINAL_REFINEMENT_REPORT.md). Local build: http://localhost:4318/?renderer=canvas. Subjective listening, physical devices, native editorial/likeness acceptance and publication permissions remain owner review items. No commit/push/deploy or Chapter 3 work is authorized or performed. Older sections below are historical.
<!-- chapter-one-refinement:end -->


**28 December recovery:** retained all runtime artwork unchanged. Fresh [timed Bangla encounter evidence](recovery-qa/chapter-one-timed-bangla.png) and the [recovery report](RECOVERY_REPORT_2026-12-28.md) supplement the historical captures below. The older statement that no photographic portrait appears is superseded by the later caption/material pass.

Captured in Chromium through the real title and game controls. The browser walked and jumped through the full street, solved the timed puzzle, reloaded at the checkpoint and completed the chapter. After a second reload it replayed with Echo Meow available. The captured content contains only runtime artwork and in-game text.

| Capture | Visual review |
|---|---|
| [Title](definitive-qa/01-title.jpg) | Left-aligned cream title reads clearly over dark foliage, with text kept away from the cat and sunlit market. |
| [Opening](definitive-qa/02-opening.jpg) and [Mimo close-up](definitive-qa/03-mimo.jpg) | The yellow-green eye, collar and warm side light read at this scale. These are two crops of one painted source, with captioned scene progression. |
| [Street start](definitive-qa/04-start.jpg) and [market façade](definitive-qa/05-market.jpg) | Rebar, worn concrete, shutter ribs, foliage and joined narrow frontages come from the neighborhood reference. Building dimensions and storefront positions are artistic reconstructions. |
| [Mid-route](definitive-qa/06-mid-route.jpg) | Trench-like drains communicate where pavement stops. Shelf posts and brackets mark the raised route independently of collision. |
| [Saiful](definitive-qa/07-saiful.jpg) and [rhythm](definitive-qa/08-rhythm.jpg) | The drum and stance identify the rhythm encounter, with a text and color cue and an untimed path. The fictional host still uses a simple stand-in silhouette. |
| [Chapter clear](definitive-qa/09-chapter-clear.jpg) and [Echo Meow](definitive-qa/10-echo-meow.jpg) | The reward has its own treatment and the replay action produces a sound, readable caption and optional particles. |
| [Portrait gameplay](definitive-qa/11-mobile-gameplay.jpg), [mobile pause](definitive-qa/12-mobile-pause.jpg) and [landscape gameplay](definitive-qa/13-mobile-landscape.jpg) | Letterboxing preserves the camera field of view. Separate controls stay visible outside the core action in portrait, and the captions remain readable in landscape. |
| [Smaller laptop](definitive-qa/14-laptop.jpg) | The HUD fits a 1024 × 600 viewport at DPR 1.25. |

Mobile portrait and landscape used Pixel 7 emulation at DPR 2.625. Both and the laptop viewport measured 0 CSS px vertical center offset and 0 px horizontal overflow. Browser coverage includes keyboard menu activation, desktop mouse and mobile taps. The initial screenshot review found unsupported-looking raised platforms and a visually underdefined rhythm location. The final pass added material grain, shelf framing and a drum station. The painted background and stylized sprites still differ in level of detail, and one dominant façade carries across the route. Final neighborhood density, a fully animated Saiful and final character anatomy need production review.

The runtime portrait resembles the tabby coloring, pale muzzle and green collar in the private review. Exact markings, proportions and recognition by the owner remain approval items. No private photo or location overlay is included here.

## Chapter 1 score and transition pass

The original Web Audio score uses a six-eighths market theme with synthesized flute-like lead, plucked string accompaniment and hand-drum accents. Read `src/khadok/marketScore.ts` for the written motif. The same cue-open event that updates the rhythm panel now triggers the round’s next pitched drum cue. Correct taps answer it, and untimed play continues to produce a reply. The exploration music clears previously scheduled notes when the scene changes, lowers under dialogue, and returns on exit. The brass gate and two courtyard bells use pitches from the same motif, and completion plays a short closing phrase.

Saiful and Mimo have refreshed close-ups from their existing reference-based art. Mimo’s new portrait also appears in the opening. The two gates lift smoothly while the physics opening takes effect immediately. Opening, encounter, rhythm and reward cards use short entrances, with motion disabled when reduced motion is enabled. The final caption now carries the scent story through the courtyard door.

The timed Bangla keyboard playthrough started from the title, completed all seven normal-difficulty rhythm inputs and reached the final door. An instrumented desktop Chromium run saw the UI cue and oscillator scheduling within 15.7 ms for all seven sampled beats. That figure is browser dispatch timing. Speaker output latency depends on the device. The emulated Pixel 7 conversation had zero horizontal overflow. The captured exploration excerpt peaked at -21.1 dBFS in the browser recording. Dialogue voices and instruments are synthesized.

[Opening](score-qa/01-opening-mimo.jpg) · [Saiful and Mimo](score-qa/02-portrait-encounter.jpg) · [Rhythm cue](score-qa/03-rhythm-cue.jpg) · [Courtyard ending](score-qa/04-courtyard-ending.jpg) · [Mobile portrait](score-qa/05-portrait-mobile.jpg) · [Tune excerpt](score-qa/chapter-tune-preview.webm)


## Caption spacing and street materials

The interaction prompt and live caption now share one stacked layout instead of independent bottom offsets. The game uses a single contextual interaction button near Saiful rather than duplicating the text above him. The existing E shortcut, touch action, and screen-reader status remain accessible. The Chapter 1 playthrough verifies that the local cat’s prompt sits above the caption.

The dialogue scenes are captioned. The old synthesized speech and replay button were removed from runtime and the production asset graph. Music, ambience, and rhythm effects remain available with independent controls.

Mimo’s opening close-up and dialogue now use a cutout of the supplied cat photograph. The Local Cat caption uses a small crop of the corresponding cat photo. Mimo’s moving frames and Saiful’s sprite and portrait still use photo-based illustrations. The supplied Saiful attachment was available to the earlier image-generation tool. A standalone photo file was not available in the accessible attachment directory for a new direct crop. Gameplay uses the existing reference-based animation so pose changes are consistent.

Concrete, timber, and shutter metal use small crops from the reference package with the raw photos excluded. The street adds a generated planter, dhol, handcart and bell plaque. Shelf brackets and supports better match the new timber and leave collision geometry alone. Canvas uses pre-scaled panorama textures and the existing outer scaling mode. Generated source assets and their provenance stay outside the runtime graph.

[Real Mimo in the opening](street-material-qa/01-real-mimo-opening.jpg) · [Market materials](street-material-qa/02-street-materials.jpg) · [Desktop prompt and caption](street-material-qa/03-desktop-prompt-clear.jpg) · [Mobile prompt and caption](street-material-qa/03-mobile-prompt-clear.jpg)
