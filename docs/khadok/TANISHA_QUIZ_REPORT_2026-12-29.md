# Tanisha lift quiz and animated boss payoff

The owner requested a stronger Chapter 3 animation/K.O. presentation and a Chapter 4 ride with Tanisha and a randomized Bangladeshi quiz hosted by Tanjo. This replaces the earlier fixed intercom/symbol/trolley main route. Earlier production reports remain historical; Chapter 5 is still unimplemented. All changes remain local on feature/khadok.

## Chapter 3

The K.O. uses two separately animated letter impacts, a short radial bloom and compact reward copy. The extra generic exit button and redundant paragraph are removed from the victory card; lift entry, replay and menu remain immediately available. Smaller responsive type keeps landscape screens usable. Reduced effects/system reduced motion remove the impact animations. Combat now has short projectile trails, subtle anticipation/breathing and bounded hit recoil, reusing the approved Shaon poses and Mimo controller. Earlier graphics, ability unlock timing, hearts, fish, checkpoints and supplied audio remain.

## Chapter 4

Mimo and Tanisha visibly board together; the doors close, travel lights move, the floor indicator advances, and Tanjo speaks through the lift speaker. Three short untimed questions interrupt the ascent at authored stops, followed by a door-opening fifth-floor arrival with Tanisha. The main ride stays inside the lift. Scent Sense remains the completion reward.

The quiz bank has eight original Bangla/English questions about Bangladesh's national flower/fruit/game, Bangla New Year, nakshi kantha and national/language observance dates. Each new ride chooses three distinct questions and shuffles all three answer positions. An identical consecutive deck is rotated, including deterministic-random fallback. The chosen deck, choices, answered count, phase and elapsed animation time are saved with the existing lift checkpoint. Reload resumes that same ride instead of changing its answers; the explicit new-ride action draws a different deck. Wrong answers retain solved work and hearts; Tanisha gives an optional hint. Number keys 1/2/3, ordinary keyboard focus and native touch all use the same answer transaction. Duplicate input cannot advance twice.

The question card is a compact region rather than a full-screen modal. It contains only host/count, one short question, three answers, one feedback line and a hint action. Irrelevant movement/combat buttons hide during the scripted ride. Pause/settings remain available and freeze both the ride and question state. Language changes preserve the deck. Caption/quiz placement adapts to portrait and landscape, keeping the characters and primary controls readable.

Old unfinished lift saves migrate correct trolley work to answered questions, preserving hearts, keepsakes and earlier earned progress. Old completed saves remain completed; replay starts the new quiz. Zero-heart saves still offer the existing retry. Save archives retain their existing three-record format, with the new quiz nested inside the lift checkpoint. Future/invalid quiz versions, duplicate question IDs, invalid choices and inconsistent completion are rejected.

## Character art

Built-in imagegen used both owner-supplied Tanisha photos under the existing reference permission. "Skeleton Tanisha" is treated as the owner's character label; her natural appearance is preserved without skeletal/body caricature. The modest white textured blouse follows the second photo, with dark jeans and flat sneakers. The strip has consistent relaxed, talking-to-Mimo and arrival-wave poses, left-facing and aligned to the existing human scale. No private photo background, watermark or food appears in the runtime art.

Ignored master: docs/khadok/asset-sources/tanisha-lift-master.png, copied from exec-4ff74a0c-b322-4cfe-953c-67aa96500e65.png under C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/. Runtime sibling asset: src/khadok/art/tanisha-lift-v1.webp, 960x640, three 320x640 cells. Export script only crops to alpha bounds and scales/encodes with a shared foot baseline. Earlier character assets remain intact.

Prompt: use both supplied photos for Tanisha's recognizable face, eyes, brows, tied-back dark hair and youthful natural appearance; healthy natural proportions, white textured long-sleeve blouse, dark jeans, sneakers; three full-body left-facing relaxed/talking/waving poses; warm semi-realistic Khadok cutout style, consistent identity/clothing, true transparent alpha, no text, backgrounds, logos, extra people or skeletal imagery. This is fictional game artwork, not a claim about a real event.

## Content references

Questions are newly authored, not copied source prose. Stable factual answers were checked against [Banglapedia's Bangladesh overview](https://en.banglapedia.org/index.php?title=Bangladesh) for national symbols/game and observance dates, and [UNESCO's nakshi-kantha documentation](https://ich.unesco.org/en/decisions/15.COM/8.B.18) for embroidered textile terminology. The Bangla New Year question asks the name of the celebration rather than a changing Gregorian date. No external service is used during gameplay; all questions work offline.

## Verification

The initial focused eight browser cases passed, covering the quiz ride, wrong answers/hints, pause, reload, replay randomization, desktop/mobile layouts and existing boss lifecycle. Unit coverage adds 1,000 seeded quiz-deck trials, shuffled answer validation, wrong/duplicate answer transactions, pause/phase timing, completion and invalid-save cases. Exact final regression, visual, renderer and build results are recorded in the verification addendum.

Before editing, the existing source/tests/scripts/docs/public tree and tracked patch were backed up at F:/Khadok-Recovery/tanisha-quiz-20261229/before.tar and before.patch. No reset, clean, new commit, push or deployment is authorized or performed. Canonical local play remains npm.cmd run local and http://localhost:5210/?renderer=canvas.

## Verification log

The full Canvas regression run passed **103/104 in 10.7 minutes**. Its single failure was an older gate-test predicate dereferencing a not-yet-loaded scene; a null-safe loading wait was added without changing gate gameplay. Final focused runs verify that correction, the new numeric-key quiz input, compact landscape K.O. and reduced-motion behavior. The newly added K.O. case is separate from the original 104-case full run.

Final verification:

- Corrected Canvas focused run: **6/6**, covering all three gate cases and all three quiz/K.O. cases. Across the full and focused runs, all **105 distinct current Canvas cases** have passed; this is not a claim of a single 105/105 run.
- Automatic renderer: **10/10** arena/lift/quiz cases, including asset retry, legacy-save migration, zero-heart retry, mobile pause/reload, music ownership and disappearing stair colliders.
- **162 unit tests in 25 files**, TypeScript, identity/secret checks and all **four maps** passed. The quiz model includes **1,000 seeded randomized rides**; these are model trials, not 1,000 manual playthroughs.
- Final ordinary production build passed after the layout/caption refinements. The existing large Phaser bundle warning remains; no new dependency was added.
- Native Chromium visual/input review completed the boss-to-lift route in desktop 1440x900, portrait 412x839 and landscape 915x412. All answer cards stayed inside the viewport without horizontal overflow, all three rides completed, and no page errors were logged. The desktop card was moved left after review showed it obscuring Mimo's feet. Phase captions now explain the current question instead of retaining the boarding line.
- Installed **Firefox 162.0.2** completed the Bangla lift with native input, hint use and reload of the exact same deck; fifth-floor completion retained three hearts and seven fish, with zero logged runtime errors. This used an isolated test profile and did not edit the owner's browser save.
- SHA-256 comparison against the task's pre-edit backup confirms **92 earlier art files unchanged**, plus unchanged base Player.ts and physics.ts. All **451 locale keys** and interpolation slots match across Bangla/English. Git HEAD remains the approved Chapters 1-2 milestone and the index is empty.
- Production audit: **64 files / 14,294,348 bytes**, 43 WebPs without EXIF/XMP, no raw matches from 33 private references, no fixture/preview markers, and **166 exact-case imports** across 160 source files without errors. Zero-byte Test-Path remains preserved.

Evidence is ignored/local under `docs/khadok/tanisha-quiz-qa/`: visual-review.json and desktop/portrait/landscape frame captures, firefox-tanisha-quiz.json and native Firefox captures, production-audit.json, preservation.json, release-inputs.json and verification.json. These checks cover browser emulation, not physical mobile hardware. Previously recorded software-WebGL performance limits remain relevant; automatic-renderer functional checks now pass for the new untimed ride.

Final source/assets/tests/docs/public backup: `F:/Khadok-Recovery/tanisha-quiz-20261229/after-local-review.tar`, with after-local.patch and verification.json. Original generated PNG master and runtime Tanisha WebP are both preserved. No new commit, push or deployment was performed. Play locally using `npm.cmd run local`, then `http://localhost:5210/?renderer=canvas`; use Continue or earned Chapter 4 selection. Answers support number keys 1/2/3 or touch, and the new-ride action draws a fresh quiz. Chapter 5 was not started.
