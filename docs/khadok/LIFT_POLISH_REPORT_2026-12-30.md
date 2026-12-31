# Chapter 4: likeness, lift presentation and adda quiz

The latest owner request is to finish Chapter 4 before the final chapter: refine Tanisha using the newly supplied face references, improve lift entry/door animation and the speaker, add meta/social-chat questions and lift turbulence/random events. Work stays local on feature/khadok. Chapter 5 is not started.

## Presentation and character

The built-in image editor used the first two photographs in the owner's latest message as identity references, and the two screenshots only as game style context. The new four-pose Tanisha strip follows the recognizable face, wavy dark hair and patterned teal/brown kurta, dark trousers and flat shoes in the reference. The nickname is not represented as skeletal anatomy or body caricature. Poses cover relaxed standing, walking, speaking to Mimo and gently bracing against lift motion.

New runtime art is `src/khadok/art/tanisha-lift-v2.webp` (1280x640, four 320x640 cells). The original v1 sprite is preserved. Alpha/scale export script: `scripts/export-tanisha-lift-v2.mjs`. Ignored master: `docs/khadok/asset-sources/tanisha-lift-v2-master.png`. Generated source remains `C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/exec-a7420c05-407a-4e5a-86ed-03b13ea96d79.png`.

Final built-in prompt specification: first two latest photographs are the same person's face references; last two screenshots are style/scale only, not identity. Recognizable natural face, medium brown skin, dark eyes/brows and shoulder-length wavy hair; patterned modest kurta from the second photograph, dark trousers, flat shoes; no bag/phone/glasses/poster/branding. Four full-body left-facing poses (relaxed, walking, palm-open speaking, calmly bracing), shared identity/outfit/scale/ground baseline, warm semi-realistic Khadok cutout, true transparent background, no text or skeletal imagery. Original generated output was copied into the workspace; export only crops alpha bounds, aligns shoes, scales and encodes.

Boarding now gives Mimo and Tanisha separate short paths and a longer eased step into the cab. Doors close with opaque warm brass panels above the actors, rather than fading into translucent bands. A short warm cut moves from closed exterior doors to an interior cutaway. Arrival opens the opaque doors with eased timing; completed-save restoration shows the open cabin immediately. Door timing is tied to saved phase elapsed time instead of a frame-dependent chase. The old moving trolley platform is hidden on the quiz route.

The large floating rectangular speaker and label are replaced by a recessed brass intercom on the lift jamb, with inset grille, screws, a ringed button and a small speaking indicator. Tanjo's name stays in the quiz interface. Earlier background art is unchanged.

## Quiz and small surprises

The append-only bank now contains sixteen authored bilingual questions: the original eight cultural questions and eight light meta questions about group-chat seen messages, cat videos, one-more-round habits, fish score, safe screenshots, spoiler etiquette, tea adda and offline play. Each fresh ride guarantees at least one cultural question and one meta question, with a third varied choice. All three answer positions shuffle. Existing saved numeric question IDs retain their meanings; reload keeps the exact current deck.

Each new ride also saves three distinct events from four possibilities: a small wobble, a buffering speaker joke, a cat-cam paw wave and an upstairs tea call. Space/touch acknowledges an event; the rail action reduces the wobble. They are optional, untimed in consequence and never spend fish, remove hearts or gate the quiz. Unacknowledged events safely move on to the next question. Event choices and acknowledged stops survive save/reload. Pause hides the event control and freezes the ride clock. Reduced effects remove physical sway and the cinematic cut.

Short post-task jokes were added to Saiful, Ifti and Shaon's nonessential dialogue, without changing task instructions, progression or challenge difficulty. Bangla remains the default. Nothing relies on live social-media services or external quiz APIs.

## Verification

Initial unit run: 163/163 tests in 25 files passed, including 1,000 mixed quiz-deck trials and strict validation of optional event saves. The full Canvas browser run completed 103/106 in 14.8 minutes. One new test exposed Space not reaching the lift event handler: the fix consumes the existing shared jump intent before clearing scripted-ride input, instead of relying on Phaser's separate keyboard event path. Another test still expected the question within five seconds despite the intentionally longer boarding/closing/travel sequence; its initial wait now allows fifteen seconds. The third failure was an older optional Chapter 2 shelf-jump timeout, under investigation in isolation. Corrected focused, renderer, visual and production results follow below.

Review also removed the old optional platform and its collider together on the quiz route, avoiding an invisible platform after arrival. Opening doors now precede the walking step; the final phase writes completion only with the matching completed chapter state. All earlier artwork and both supplied recordings remain unchanged.

Before editing, the source/assets/tests/scripts/docs/public tree was preserved at `F:/Khadok-Recovery/lift-polish-20261230/before.tar` with before.patch. No reset/clean, commit, push or deployment was performed. Local launch remains `npm.cmd run local` and `http://localhost:5210/?renderer=canvas`.

## Final verification log

The corrected focused Canvas run passed **5/5**, including all four lift/K.O. checks and the unchanged Chapter 2 optional shelf route. The latter passed in 5.8 seconds in isolation, so the full-run timeout was not reproduced and no Chapter 2 gameplay change was made. All **106 distinct Canvas cases** have now passed across the full and corrected focused runs; this is not a single 106/106 run.

The new door/event test verifies opaque panels move inward above character depth, then hide only for the interior view; Space acknowledges and saves the event; pause removes its control and freezes elapsed time; reload preserves event choices/acknowledgement; all three questions finish without losing hearts/fish; completed-save reload shows open doors. It also checks that no invisible legacy platform remains on the quiz route.

The Chromium visual/input review completed the Bangla boss-to-lift route at desktop 1440x900, portrait 412x839 and landscape 915x412. Boarding, partial door closing, interior travel, event acknowledgement, question and arrival frames were captured and inspected. All three decks completed with seven fish retained and no page errors. The answer cards had zero horizontal overflow and stayed inside every viewport. Mobile testing uses browser emulation rather than physical hardware.

Preservation checks against this task's pre-edit backup confirm **93 earlier art files unchanged**, plus unchanged base Player.ts, physics.ts, CampaignMusic.ts and both supplied audio recordings. The 456 Bangla/English message keys and interpolation fields match. Git remains feature/khadok at the approved Chapters 1-2 milestone, with an empty index; the new work remains uncommitted.

Final automatic-renderer run: **11/11 passed in 3.5 minutes**, including the new opaque-door/event/Space/pause/reload test and native mobile quiz input. Installed **Firefox 162.0.2** completed the new Bangla cultural/meta deck with hints, an intervening reload, three hearts and seven fish preserved, and zero logged runtime errors. Both browser reviews used isolated test saves; the owner's browser data was not replaced.

Final `npm.cmd run check` passed: identity and secret checks, **four valid maps with zero map warnings**, TypeScript, **163 unit tests in 25 files**, and the ordinary production build. The pre-existing large Phaser chunk warning remains. Reduced effects now also suppress the moving travel-light strips; the quiz and event controls remain usable.

Production audit: **64 files / 14,388,220 bytes**, 43 WebPs without EXIF/XMP metadata, no raw binary matches from 33 private reference files, no test/preview markers, and **166 exact-case imports across 160 source files without errors**. The zero-byte accidental terminal artifact `Test-Path` remains preserved. No dependencies were installed or execution policies changed.

Evidence lives locally under ignored `docs/khadok/lift-polish-qa/`: visual-review.json and desktop/portrait/landscape captures; firefox-lift-polish.json and Firefox frames; preservation.json; production-audit.json; release-inputs.json; verification.json. Full-run failure summaries are retained alongside the corrected-run results. Browser emulation is not a physical-device performance certification, and previously documented software-WebGL performance limits still apply.

Final backup is `F:/Khadok-Recovery/lift-polish-20261230/after-local-review.tar`, accompanied by after-local.patch and verification.json. It includes untracked source, runtime art, audio, tests, scripts, documentation and the ignored generated art masters. Launch with `npm.cmd run local` and use the existing **http://localhost:5210/?renderer=canvas** address; Continue or earned Chapter 4 selection enters the saved ride. The replay action draws a fresh mixed deck and event sequence. Chapter 4 is ready for owner review; Chapter 5 remains unimplemented. No new commit, push or deployment occurred.
