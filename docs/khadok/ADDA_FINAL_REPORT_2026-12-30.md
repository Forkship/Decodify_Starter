# Chapters 1–4: adda language and Chapter 4 review

The owner requested the exact character name **Skeleton Tanisha**, Bangladeshi humour rather than a general-knowledge questionnaire, a simpler conversational presentation, and a thorough review through Chapter 4 before authorizing the final chapter. This report supersedes earlier mixed cultural/general-knowledge deck descriptions. Work remains local on feature/khadok.

## Chapter 4 content and dialogue

The displayed identity is **Skeleton Tanisha / স্কেলেটন তানিশা** in introductions, boarding, hints, event reactions, completion and both languages. Internal asset filenames and checkpoint keys stay stable. The owner-approved natural character artwork is unchanged.

Fresh rides draw three unique questions from twelve authored humour/adda prompts, with at least one everyday Bangladeshi humour scenario and one game/chat reference. Examples include a friend claiming “এই তো নিচে” while a pressure cooker whistles at home, the last singara on a shared plate, the guest-biscuit tin holding sewing supplies, “একটু নাস্তা” becoming a picnic, exam-night group chat, the fan seat after power returns, rickshaw “এই সামনে,” and repeated lift-button presses. The humour is original, gentle and contextual; there are no copied meme images, live trends, political jokes or external quiz services.

The eight earlier general-knowledge IDs and four advice/game-fact questions remain valid only to restore older unfinished decks. They are never selected for a new ride. All 24 bank IDs are append-only, so existing answers retain their meaning. Three replies shuffle independently; reload keeps the exact saved deck, events and correct work. Wrong replies invite another try without losing hearts or fish. Skeleton Tanisha's hint explains the joke rather than testing obscure trivia.

The rectangular questionnaire is replaced by a warm speech bubble, compact Tanjo speaker label and three numbered reply buttons. A single footer holds the optional hint and input reminder. Duplicate instruction captions above the question are removed. Feedback is hidden until needed, and hint/wrong-answer text uses the same conversational voice. Number labels are hidden from the accessibility name so screen readers hear the reply itself. Keyboard 1/2/3, focus navigation and touch still share one transaction. No typewriter delay locks the reader into dialogue.

Spoken captions in the lift use a small speech bubble. The existing physical boarding, door opening/closing, interior cut, random events, reduced-effects support and character poses remain. No new music or visual assets were generated in this revision.

## Language and connection review

Bangla dialogue uses familiar local forms such as “আয়,” “রে,” “তাড়া নাই,” “কোনটা কোথায় রাখলি,” with occasional everyday Banglish such as প্র্যাকটিস, হেল্প and গ্রুপ. Control prompts stay direct and explicit. The English fallback retains the same intent and does not replace the default Bangla.

Review found obsolete Shaon instructions suggesting the optional flags and bells were mandatory. The greeting now says to climb to the summit and use those toys only for practice. A stale string saying Chapter 4 was unimplemented was also corrected. Saiful's explanation, Ifti's inspection/completion dialogue, the lift welcome, success/wrong replies, arrival and exploration copy were refined without changing progression conditions or puzzle answers. Generic menu controls and accessibility descriptions retain their clear functional wording.

Progression remains Chapter 1 portal → Chapter 2 → Chapter 3 summit encounter → Chapter 4 lift. Echo Meow, Pounce, fish collection, three hearts, Slide Punch and earned Scent Sense retain their existing save architecture. Chapter selection, Continue, retry, pause/settings, portable archives and asset-error recovery are part of the regression review.

## Final chapter boundary

Chapter 5 is **not started**. The Chapter 4 completion save and Scent Sense are the handoff preparation for the owner's planned first main boss. Its identity, arena, phases and Mimo/Tuktuki story remain for the next approved task. No Chapter 5 unlock bypass, scene stub, map or deploy was added. This revision ends with the existing fifth-floor completion/exploration actions.

## Verification log

Before edits, the complete local source/assets/tests/scripts/docs/public tree was backed up to `F:/Khadok-Recovery/adda-final-20261230/before.tar`, with before.patch. The preservation audit confirms **94 earlier art files unchanged**, unchanged base player/physics, 456 matching locale keys/interpolation fields, the approved Chapters 1–2 Git HEAD and an empty index.

Initial ordinary checks passed before the final identity compatibility test was added. The updated unit test exercises 1,000 fresh decks containing only adda/meta questions, category variety, shuffling, event persistence and old general-knowledge save continuation. Final exact totals and browser results will be recorded below.

The first visual review completed desktop and portrait rides and captured the landscape question layout. Its landscape completion timed out while development source was being formatted, causing Vite to reload during the scripted run; it will be repeated with source edits stopped. This is not counted as a completed landscape review.

The full Canvas regression run completed **105/106 in 12.9 minutes**. The single timeout was the Chapter 1 automated route missing a ledge jump, losing one heart, restoring safely and then waiting for horizontal input which death recovery intentionally releases. The route driver now queues the raw jump-key event on the rendered ledge frame, rather than after a second protocol round trip; it never teleports the player or changes collision/physics. Its dialogue assertion now reads the authored English resource instead of the superseded wording. The route and final lift tests are being rerun together.

A separate content-layout fixture now sweeps all 24 saved/new questions, all 72 replies and every hint in both languages at 360x640 and 915x412. This fixture checks text bounds, answer accessible names, touch target height and the exact Skeleton Tanisha identity; it is distinct from the normal campaign playthroughs and is not counted as 96 complete rides.

The final focused Canvas run passed **8/8 in 2.0 minutes**: the complete keyboard Chapter 1 route, Bangla sound trail, mobile street controls, K.O., door/event/pause/reload behavior, wrong replies and hints with keyboard focus retained, replay randomization, mobile quiz completion and the entire bilingual content-layout sweep. Together with the full run, all **107 distinct current Canvas cases** have passed across runs. This is not a claim of a single 107/107 run. The first focused invocation did not load any tests because Node required JSON import attributes; test resources now use Node's file reader, with no game-runtime workaround or dependency change.

The new interface keeps hint and answer touch targets at least 44 pixels high, hides unused feedback, retains keyboard focus on the hint action after it renders its response, and removes duplicate event acknowledgement captions. Fresh quiz selection excludes not only general-knowledge questions but also the old advice/game-fact prompts, keeping the twelve active questions focused on humour. Older checkpoints still resume without discarding answered work.

## Final results and local handoff

- **164 unit tests in 25 files passed**, including 1,000 fresh humorous-deck trials, exact bilingual character identity and older general-knowledge save compatibility. Identity/secret checks, TypeScript, all **four maps with zero map warnings**, and the ordinary production build passed. The existing large Phaser chunk warning remains.
- Automatic renderer: **11/12 in the full focused run**, then **1/1 for the corrected exhaustive layout fixture**. All twelve distinct cases passed across these runs. The layout fixture first needed an explicit base URL for both language contexts; its next attempt hit software-WebGL readback stalls within the 90-second budget. It now sleeps the background game-render loop only while measuring DOM content, leaving the other eleven live gameplay tests unchanged. The final 96-view sweep passed in **17.2 seconds**. This does not certify hardware WebGL performance; the previously recorded software-rendering limits remain.
- Final Chromium visual/input review completed the complete boss-to-lift route at **1440x900 desktop, 412x839 portrait and 915x412 landscape**. All three fresh humour decks completed, seven fish remained saved, card bounds stayed inside the viewport without horizontal overflow, and no page errors were logged. Screenshots of boarding, doors, events, questions and arrival were inspected. No source edits occurred during this successful final visual review.
- Installed **Firefox 162.0.2** completed the Bangla ride with native input, a Skeleton Tanisha hint, intervening reload of the exact deck, three hearts and seven fish preserved, and zero logged runtime errors. Test profiles were isolated from the owner's browser saves. Mobile review uses browser emulation rather than physical devices.
- Preservation: **94 earlier art files unchanged**, base Player.ts/physics.ts unchanged, 456 matching Bangla/English keys and interpolation fields. No new dependencies, execution-policy changes, music edits or graphics replacements were introduced. The approved Chapters 1–2 Git HEAD and empty index remain.
- Production audit: **64 files / 14,395,839 bytes**, 43 WebPs without EXIF/XMP, no raw matches from 33 private reference files, no fixture/preview markers, and **166 exact-case imports across 160 source files without errors**. Zero-byte Test-Path remains preserved.

Evidence is local/ignored under `docs/khadok/adda-final-qa/`: visual-review.json and desktop/portrait/landscape captures; firefox-adda-final.json and native Firefox frames; preservation.json; production-audit.json; release-inputs.json; verification.json and the retained full-run failure context. Run totals above distinguish model trials, layout fixtures and actual campaign routes.

Final backup: `F:/Khadok-Recovery/adda-final-20261230/after-local-review.tar`, alongside after-local.patch and verification.json. It preserves all current tracked/untracked source, runtime assets, audio, tests, scripts, documents and ignored generated art masters. No reset, clean, new commit, push or deployment was performed.

Play using `npm.cmd run local` and **http://localhost:5210/?renderer=canvas**. Existing completed saves can use **আবার ওঠো · নতুন প্রশ্ন / Ride again · new questions** for the new humour deck. Continue restores an unfinished older deck safely. Chapter 4 is ready for owner review; Chapter 5 remains unstarted pending approval.
