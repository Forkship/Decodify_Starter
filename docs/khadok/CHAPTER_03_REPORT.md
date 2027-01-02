# Chapter 3 — Stairway to Khadok / সিঁড়ির চ্যালেঞ্জ

## Language and connection review - 30 December

Chapters 1-4 received a local language/connection regression review. Chapter 4 now uses the exact Skeleton Tanisha identity, everyday Bangladeshi humour and a compact speech/reply interface. Earlier mandatory flag/bell wording was corrected to describe optional practice. No earlier art or base movement physics changed; Chapter 5 remains unstarted. [Current implementation and actual checks](ADDA_FINAL_REPORT_2026-12-30.md).


## Current revision: Tanisha's randomized lift ride and animated K.O.

Verified locally: 162 unit tests, four valid maps, final production build, all 105 distinct Canvas cases passing across the full/corrected focused runs, and 10/10 automatic-renderer cases. Desktop/portrait/landscape visual review and a native Firefox 162.0.2 Bangla ride completed without runtime errors. All 92 earlier art files and base movement physics are unchanged. Full run history, remaining platform limits and final backup paths are in the linked report.

Chapter 3 now has a compact animated K.O. impact/radial payoff and refined recoil/projectile motion. Chapter 4 follows Mimo and owner-referenced Tanisha inside the lift: boarding, closing doors, upward travel, three randomized Bangladeshi-themed questions hosted by Tanjo, then fifth-floor arrival. Questions and answers shuffle per new ride, while reload preserves the current deck/progress. Wrong answers are safe; Tanisha offers hints. The quiz uses a compact desktop/mobile card, keyboard/touch input and the existing saved campaign architecture. [Actual implementation, art provenance and verification](TANISHA_QUIZ_REPORT_2026-12-29.md). Older fixed-riddle/trolley reports below describe earlier builds. Chapter 5 remains unimplemented; new work stays local/uncommitted.

## Milestone

The owner approved Chapters 1-2. Verified milestone **06c86f68ee3c5f3527797efbeb4950c4e799cdc7** (feat(khadok): complete and stabilize chapters 1 and 2) was committed with the owner-supplied repository-local identity and pushed to **origin/feature/khadok** under the owner's subsequent explicit instruction. The remote branch hash was verified. No Chapter 3 source/assets are in that commit. Earlier milestone/publication documents correctly describe the decision before that subsequent instruction; publication-rights findings remain recorded. Main was unchanged and no deployment was performed.

## Local implementation

A separate lazy-loaded StairScene uses GameScene, the unchanged fixed-step controller/KhadokPlayer, approved HD Mimo atlas, catPose, StreetOverlay, shared settings, PounceState, input ownership and compatible audio cleanup. Chapter 2 completion offers a direct cinematic entry; normal chapter selection unlocks only after earned Pounce. Continue prioritizes an established stair checkpoint. The new checkpoint is nested in the existing campaign progress record so abilities, rewards and entry intent persist in a single write; portable export/import carries it without changing the archive's three-record format.

The original fictional course has six landings and five rising flights. A safe entrance ring teaches Pounce, a first sound toy teaches Echo, then Shaon introduces an untimed three-flag course, two ordered sound toys and a final combined Pounce/Echo course. The athlete ribbon persists at completion; Chapter 4 is upcoming only and Scent Sense is not granted. Optional keepsakes and moving toy benches provide alternate movement; assistance widens targets and slows the harmless moving toy. Falls return to the last validated safe surface without deleting earned objectives.

## Art and audio

The private green staircase photo informs lime walls, cream stone, metallic railings and daylight only. The authored side-view geometry reproduces no private access layout. A new generated wall backing is composited behind collision-aligned cream/marble tops and metallic railing motifs. Native source masters stay ignored under asset-sources.

Shaon uses the owner's newly supplied labeled photo: round glasses, side-parted dark hair, subtle facial hair, olive hoodie and red/cream scarf. Printed logos and the coastal photo background are omitted. Three generated full-body poses and matching portraits follow the established 320 x 640 human-cell/248px scene-height pipeline. All previous artwork is retained. A mistaken initial interpretation of the image preview led to a redundant background-removal request; actual alpha inspection found **1,062,474 transparent pixels of 1,572,864** and checkerboard review confirmed proper transparency. No local matting or semantic image alteration was performed.

The original stairScore extends the explicitly requested existing procedural Web Audio workflow. Existing independent music/ambience/effects gain, mute, reduced FX, captions and Firefox-compatible fade cleanup are retained. No recordings, copied music or real-person voice impersonation are used.

## Verification

The normal-control Chromium course driver completed all five flights, practice, flags, ordered bells, final combined course and ribbon with zero browser errors; only prior-chapter prerequisites were seeded. Installed **Firefox 162.0.2** independently completed the full Bangla course with native mouse/keyboard input and persisted the ribbon, with no logged errors. No objectives, ability events or completion flags were injected during either full course.

- Complete Canvas regression: **87/87 passed in 7.4 minutes**. Final Chapter 3 coverage: **6/6 passed in 22.8 seconds**, including two subsequently added cases. All **89 distinct browser cases** were verified across those runs.
- Actual AUTO Chapter 3 checks: **6/6 in 44.6 seconds**. Shared entry/Pounce AUTO checks: **5/5**. The first combined compatibility run still forced Canvas in the new chapter tests; their URLs were corrected and all six were rerun with AUTO selected.
- Final production check: **141 unit tests**, including the existing 1,000 deterministic lobby trials; three valid maps, zero map warnings; TypeScript, identity/secret checks and the normal build passed. These state trials are not represented as 1,000 full browser playthroughs.
- New save tests cover the earned gate, atomic nested checkpoint, invalid/future checkpoint rejection, ribbon/portable-save persistence and map/art surface alignment. Browser checks cover pause/settings hierarchy, cooldown/save restoration, fall recovery, listener count, Continue, direct Chapter 2 entry, mobile completion, ordered-toy mistakes/reload and failed artwork retry into the correct chapter.
- Desktop, mobile portrait and landscape Bangla opening, world, encounter and movement captures were reviewed. Native mobile touch jumping/movement and Pounce worked, logical view remained 960×540, and horizontal overflow/browser errors were zero. These are emulated devices, not physical-device certification.
- Visual review found and corrected Mimo's missing approved origin pivot and Shaon's transparent foot padding. Final captures show both grounded on the visible marble top. Camera look-ahead eases toward its offset; reduced FX uses no look-ahead. Original character sheets, physics and Chapter 1 presentation are unchanged.

Earlier unsuccessful checks are retained: one retry test expected “Retry” instead of the actual “Try again”; a focused distant-position fixture triggered the intended fall recovery until its safe position was updated; an old unit expectation still counted two playable maps; and a PowerShell pipe damaged two added Bangla strings. The strings were restored directly and the full Unicode/interpolation check passed. Native Firefox's first driver attempt clicked chapter selection before the menu redraw; adding a DOM wait corrected the driver. No legitimate progression assertion was removed.

Evidence is local under `chapter-three-qa/`: `native-playthrough.json`, `firefox-stairs-bn.json`, `visual-review.json`, screenshot sets, `motion/`, `audio.json`, `performance.json`, `production-audit.json`, and `preservation.json`. Native full-course controls are distinguished from seeded focused layout/recovery fixtures.

The final corrected-art native course recording is **49.24 seconds** for the known-route automated input driver, including a safe recovery and all required challenges. This is an expert scripted route, not a measured first-time human completion time; pacing and optional-route interest remain owner playtest judgments. Desktop/portrait/landscape review recordings and a separate Bangla Chapter 2-to-3 handoff recording are retained. One later course-driver attempt missed the second bell because a moving bench changed its expected stopping point; the repeat used native Echo input near visible sound toys and completed without injected progress. A TypeScript annotation was also corrected in the local audio-capture helper; runtime source was unaffected.

## Measured performance and preservation

Two 90-frame samples per chapter/renderer/layout were measured serially on the same local production build: **24 samples**, with zero browser errors or external requests. Canvas median frame interval was **16.7ms** in all three chapters on desktop and emulated mobile. Chapter 3 Canvas p95 was **16.7–16.8ms**, matching the same-run Chapters 1–2 baseline. Physics continued at approximately 60 steps/second.

This host's AUTO backend reports **ANGLE SwiftShader software Vulkan**, not a hardware GPU. Desktop medians were Chapter 1 **66.6–66.7ms**, Chapter 2 **83.4ms**, Chapter 3 **66.7ms**; emulated-mobile medians were **50ms**, **66.7ms**, **50ms** respectively. Canonical Canvas remains recommended here. These samples do not certify hardware WebGL or physical-device performance.

The eight-second original-audio capture peaked at **−22.04dBFS**, with **zero clipped samples**. The measured paused output gain fell to approximately **0.000059**. This verifies capture/levels and fade behavior; subjective listening approval is not claimed.

All **85** original runtime artwork files are byte-identical to the pushed milestone. Player, physics tuning, KhadokPlayer, Chapter 1 scene and StreetOverlay remain identical. Raw reference photographs/source masters stay ignored; no raw-reference hash or fixture marker was found in the ordinary build. Git's index remains empty and no Chapter 3 commit/push was made. No deployment command was issued; remote hosting automation was not inspected.

Final ordinary build: **55 files / 5,965,914 bytes**, 40 WebP metadata checks; 33 private-reference files checked with zero raw matches; 142 source/test TS/CSS files and 149 exact-case imported inputs audited without errors. An additional local source/test/script/documentation archive and tracked patch are preserved at `F:/Khadok-Recovery/chapter3-milestone-20261229/chapter-three-local-review.tar` and `chapter-three-local.patch`. The earlier full recovery archive retains private originals and local evidence.

## Local launch and scope

Run **npm.cmd run local**, open **http://localhost:5210/?renderer=canvas**. Use the Chapter 2 ending, earned Chapter 3 selection, or Continue after entering stairs. Existing localhost saves stay at the same origin. Chapter 3 remains uncommitted and unpushed for owner review. No Chapter 4 implementation.
