# Mission Impossible Murgi — Part II

## Arena arrival and combat refinement ? 31 December 2026

Mimo now slows from the road into an 11.5-second protected arrival, catches his breath and coughs beside Tuktuki, then faces Lady Don entering the Jabbarer Boli Khela arena. Character positions ease into the live fight. Connected strike chains, timed-dash avoidance, perfect-guard feedback, wider collision separation and grounded kick motion refine combat. Mobile controls retain eight clear actions and at least 44px targets. Original cough audio honors effects volume, mute and pause.

Verified: 218 unit tests and 24 browser checks covering desktop, landscape/portrait mobile emulation, muted/reduced-motion Continue, keyboard/touch wins and the ending. See [the arena arrival report](ARENA_ARRIVAL_COMBAT_2026-12-31.md). Physical-device and new hardware-WebGL testing are not claimed.

## Shorter chase and transition-reliability revision ? 31 December 2026

The owner requested a direct push to main after verification. Chapter handoffs now display a persistent scene snapshot/approved background and loading progress while assets load, with retry if loading stalls. The lift completion card is compact, the parcel/bonus shelf scene has refined ledges and crisp labels, and the 16-second montage uses twelve edited story beats with improved actor staging. The runner is shorter, with a brief optional automatic plane boost, a safe return to street obstacles, a larger following Lady Don, readable moving tom-toms, a stronger helicopter entrance and a short midnight approach to the arena. Existing save timelines, fish and skills are retained.

Verification: 214 units and final production checks pass; 163 distinct browser scenarios are covered across the full run and documented corrections. See [the cinematic rework report](CINEMATIC_REWORK_2026-12-31.md) for exact run counts, original failures, corrected assertions, visual evidence and limits.

## Latest chapter locks and rooftop handoff ? 31 December 2026

Later chapters now show explicit disabled locks and unlock in sequence; valid earned saves are preserved. The kitchen escape leads through a short rooftop breathing beat into the animated memories montage and chase automatically. Rooftop exploration can defer departure; the right-hand paw-print route starts it directly. Lady Don has matching smoke surprise, shielding, coughing and searching poses, plus consistent montage/interlude appearance. A Canvas text scaling defect found in the screenshot review was corrected and covered by a regression guard.

Verified: 212 unit tests, five maps, TypeScript and production build; 155/155 full browser cases, 9/9 targeted follow-ups and the final 1/1 rooftop-label regression (156 distinct scenarios overall). Desktop and rotated-phone Bangla captures have no page errors or horizontal overflow. No physical-device or new hardware-WebGL benchmark is claimed. No commit, push or deployment. See [the final handoff review](ROOFTOP_HANDOFF_REVIEW_2026-12-31.md) for evidence, limits and the verified launch command.


## Landing, pause, quiz and replay polish

The shared fixed-step world now detects landed drops exceeding 360 logical pixels. Ordinary jumps, initial placement and abrupt teleports do not damage the player. A live stair test verifies one heart lost on landing, no repeat loss while standing and no loss after a normal jump. Stair, street, lift and kitchen damage hooks use existing recovery logic. The jump is still Chapter 2 Pounce, required for the climb. Slide Punch is Shaon's victory reward and Vanish remains Tuktuki's rescue skill.

Pause cards include a short randomly chosen Mimo fact, avoiding the previous choice. Runner pause adds retry checkpoint and full replay. The completed ending also offers full run replay. Fish collected in the run resets on full replay while earned campaign rewards stay intact. Checkpoint retry retains run fish.

Stair wall plates now explicitly use the full __BASE frame. This prevents the marble platform subframe from becoming a stretched background after replay. Shaon's first encounter includes a one-second roof drop, soft impact sound, dust and floor cracks. The camera shakes only when reduced effects are off. Saved encounters resume without repeating the drop.

New rides select three of nine original current-humor questions, excluding the immediately preceding ride. IDs from previous decks remain supported for saved rides. The topics include district travel maps, traffic games, food reels, AI paws, sponsored fish reviews and nostalgic memes. Correct answers are shuffled. Bangla text remains the default. Portrait answers stack vertically. Desktop, portrait and landscape quiz and pause screenshots have no page errors.

Lady Don's replacement assets derive from the newly supplied face/outfit reference. The kitchen, arena and running sequence use matching generated art. Her reward pose also uses the updated likeness. The beach uses a subtle sand-contact patch below the cats, grounded shadows and a softer reflection.

Sources used for tone research were the supplied Parade sarcastic-quotes collection (https://parade.com/1079501/stephanieosmanski/sarcastic-quotes/), The Daily Star's 2026 internet-trends roundup (https://www.thedailystar.net/life-living/news/7-internet-trends-took-over-bangladesh-2026-4373656), and TBS's meme-marketing coverage (https://www.tbsnews.net/features/panorama/i-have-meme-can-low-cost-promotional-tool-replace-traditional-ads-1257531). Questions and dialogue are original writing. No third-party quote list or memes were copied.

The production check passed with 212 unit tests. Forty targeted chapter, runner, quiz and Shaon browser tests passed. The first run had 39 passes and one test locator using an outdated restart label, which was corrected. The repeat run passed all 40. Review images and logs are under boli-qa/polish-final-*. Mobile checks use emulation. Artwork remains generated 2D sprites, not a complete 3D reconstruction. No commit, push or deployment.


## Fall voice and final beach review

The requested generated fall reaction says “ও বাবাগো! Oh my God!” and uses the effects mix with an 1800 ms debounce. Keyboard and pointer pause actions stop the clip. Repeated keyboard and touch fall tests also assert that fall audio plays at a valid volume without duplicate calls on every frame.

Both credit locations use Ahnaf Chowdhury. The beach sequence now has a slower four-pose walk, shared pauses, a glance, a playful head touch and a seated sunset finish. Three brief captioned exchanges honor the captions preference. Pauses stop forward travel. Alpha bounds align each pose to the sand. Short pose transitions, contact shadows and reflections support the motion. Detailed cat atlases preload with the scene to avoid showing the old procedural fallback while images load. Duplicate fallback drawing was removed from normal frames.

Final verification passed the production check and 210 unit tests. The broad Canvas run covered 149 browser cases and passed 146 initially. Three failures were two outdated credit expectations and a duplicate ledger caption. All three were corrected and passed the nine-case follow-up, which also checked fall audio, respawn, pause, reload and credits. The final preload adjustment passed another three ending cases. An uninterrupted ending had no page errors and finished at audio time 173.011 seconds against a 173-second target.

The review used desktop Chromium and emulated mobile sizes. The ending uses detailed 2D sprite animation. No new physical-phone or hardware-WebGL benchmark was performed. The Vite chunk-size warning remains. Git whitespace checks pass with CRLF handling, no tracked files were deleted, and no commit or push was performed.

Logs are in boli-qa/release-final-check.log, release-browser.log, release-corrections.log, ending-final.log and continuous.json. The local Git snapshot is boli-qa/pre-push-local.json. The local launch remains npm.cmd run dev -- --host localhost --port 5210 --strictPort.


## Death, KO and chapter route correction

The defeat card now enters from the bottom with a vector cat ghost and balloon, adapting the supplied visual reference to the existing Bangla controls. KO uses orange outlined lettering with a brief impact animation and radial streaks. Both support reduced motion. These are original interface adaptations, rather than imported book-cover or game screenshots.

Earlier chapter replays now hide and reject later abilities. Chapter 1 does not expose Pounce or Slide Punch. The lobby cannot use Slide Punch. The stair course retains its existing Chapter 2 Pounce prerequisite. Slide Punch is hidden and rejected before the local Shaon defeat. Earned save flags remain intact. Echo Meow is hidden on the stair climb and available during the boss encounter. Vanish remains tied to the Tuktuki rescue.

On the fifth floor, the right-hand interaction now opens Chapter 5 and initializes its checkpoint. G still provides scent guidance. The objective explicitly directs the player to walk past Iftee and press E. Both the completion button and the walking doorway passed browser tests.

The ending retains the detailed four-pose sprite animation. Contact shadows, footprints and a softer reflection improve grounding. It remains a 2D cinematic rather than a fully rigged 3D sequence. Six death/KO layout fixtures were visually reviewed in desktop, portrait and landscape sizes. The screenshots use seeded layout fixtures, while separate browser tests verify actual combat death and retry behavior.

Production check passed with 210 unit tests. Eighteen chapter, lift and Shaon browser cases passed. Both Chapter 5 handoff cases passed. Logs are in boli-qa/impact-final.log, impact-browser.log and doorway.log. All work remains local and uncommitted.


## Visual and progression review

The ending now uses four detailed cat poses with a transparent background, carrying the chicken and holding paws. The software rig remains as a loading fallback. These are generated 2D sprites. Desktop, portrait and landscape screenshots are in boli-qa/.

Ability controls now respect hidden attributes above all later layout rules. The activation code still checks earned progress. Chapter selection already gates Chapters 2 through Part II by campaign rewards. Existing earned abilities remain available on replay. No saved rewards were removed.

Chapter 2 has a marked interactive exit at the far end of Pounce practice. It opens the completion screen and direct Chapter 3 transition. Native movement and interaction passed the new browser test. Street signs now use 3x text raster resolution and slightly larger type. Lobby labels use the same density. Sound trail choices have compact cards, current-step highlighting and a mobile landscape layout. Ifti's inspection shows the current parcel symbol on a table beside a paw cue.

Verification includes the production check and 210 unit tests, 17 initial progression and ability browser tests, desktop and mobile sound-trail screenshots, and the new walking-exit test. Phone checks use emulation. Local changes remain uncommitted.


## Lady Don rematch and Cox’s Bazar closing sequence

- The fight now buffers late follow-up inputs for up to 160 ms. Chaining jab into kick raises the kick damage. A tight block gives a longer counter window and lets Mimo immediately break guard. Hold left with dash to retreat. Lady Don adds a rush in phase two and a feint in phase three.
- Tuktuki watches from the side. Once per attempt, surviving a hit at 48 health or below restores 18 life and refreshes Vanish. Continue preserves use of this assist.
- A five-second generated crowd cheer plays on victory. The shared meal is saved before the gift scene. The original user MP3 (roni8090--342226.mp3, copied to cox-ending-user.mp3) cues at 1:53 for the final chorus. A one-minute skippable scene includes the handoff and a sunset walk from second eight. Replay and Continue preserve the victory. The song is used once in the scene. No permission for public distribution is implied.
- The beach uses a generated still and animated depth-sorted 3D joints projected to a 2D canvas. The rear-view cats are stylized, with a shared paw joint, stride, tails, footprints and reflections. The arena uses the existing art and a new generated kneeling Lady Don pose.
- Production check and 210 unit tests passed. The Canvas regression run passed all 24 Part II, rooftop and cinema tests. Touch and orientation were emulated. See boli-qa/closing-check.log and boli-qa/closing-browser.log. No new hardware WebGL benchmark was run. After playback synchronization and menu background fixes, all three affected browser cases passed again. An uninterrupted Canvas run finished at 173.019 seconds of audio against a target of 173 seconds with no page errors. See boli-qa/continuous.json and boli-qa/sync.log.

## 31 December 2026 · Midnight at Laldighi

The run now ends on a floodlit sand ring inspired by Jabbarer Boli Khela. The tired arrival plays for 12 seconds or skips with Enter. Lady Don faces Mimo in three phases. Tuktuki follows on her own. This replaces the earlier seal puzzle described below.

- Step with arrows or A/D. J jabs, K kicks and L or Space guards. Chain a jab into a kick for extra damage. Guard a sweep in the last 600 ms, an overhead in the last 320 ms. A successful defence opens an 840 ms counter window. Shift dashes, F slides into a punch and V vanishes. The touch dock mirrors these actions.
- The boss accelerates at 80 and 40 HP. Retry restores Mimo and restarts the current phase. Legacy saves convert seal progress into damage. Victory persists the shared meal. No separate Tuktuki command is needed.
- New generated ring and six Mimo poses use boli-night.png and boli-mimo.png. The supplied Alex Morgan MP3 matched boss-battle-user.mp3 byte for byte. The fight restarts this track. Reduced effects suppress impact droplets and scratches.
- The renderer reuses chase sprites and sets up the arena on entry and resize. The fixed simulation advances in 20 ms steps. QA screenshots and test logs are in boli-qa/. Phone tests use Chromium emulation.
- Production check passed with 207 unit tests. The initial Canvas run passed 21 of 22 tests. After fixing defence during attack recovery, the three focused tests passed including keyboard victory, touch retry and legacy saves. Six desktop and phone layouts passed. WebGL passed touch and legacy checks. Larger WebGL runs missed input or intro timing under load. The 800×450 rerun with frame-synchronized DOM keys and tracing off passed through victory and reload. Canvas is recommended on this PC.


## 31 December 2026 · Harbour recovery

After missed plane pickups, Mimo and Tuktuki cross a lit pier over the same credited harbour photograph. The helicopter launches arcing foam shots from fixed release points. Impact rings, trails and short landing bursts replace the full-length aiming lines. Reduced effects suppress extra particles. Mimo and Tuktuki keep the existing rear-view textures with offset stride motion.

Defeat now stores a playable checkpoint and preserves fish. Harbour retries start at the helicopter entrance or the latest 15-second marker, with earned flight retained. The new retry card includes Mimo’s portrait, the saved catch and context-specific Bangla or English jokes. The menu and keyboard focus controls remain available.

A ten-second Canvas test crossing the helicopter entrance without a plane advanced on desktop and both emulated phone orientations. A permanent hang did not reproduce. On the cached-background build the desktop sample had 502 animation frames with a 16.7 ms median, 33.4 ms p95 and 66.7 ms maximum, compared with 426 frames and 83.3 ms maximum before the changes. Emulated portrait and landscape p95 values were 33.4 and 49.9 ms. These are short host-specific samples taken before the final pier edge adjustment. Results and screenshots are under harbour-qa. Physical phone performance remains unverified.

The production build, 204 unit tests and 21 focused Chromium Canvas cases passed. Installed Firefox passed a separate keyboard and pointer run covering the ground helicopter entrance, pause, reload, retry, nine cooperative finale targets and the saved ending. Both browser suites used isolated saves. The latest screenshots are harbour-qa/firefox-volley.png and harbour-qa/firefox-retry.png.


## 31 December 2026 · Paper plane and harbour pursuit

Steer through the paper plane between 1:56 and 2:10 on the route clock. Its row and lane depend on the saved seed. A second chance appears at 2:15.9. Both cats ride together, bank across the three lanes and collect airborne fish. Missing both pickups keeps the cats on the road. Either path meets Kuni Hasina at 2:21, with a four-second lead-in and the supplied boss music. All other actors, pickups and road hazards clear until 3:20. Orange rings mark incoming foam shots. A lane change, jump, Vanish or a timed Dash works. Normal running resumes in the rain. The total route duration stays at 270 seconds.

The cockpit is a caricature derived from the user-provided photo. The flight uses Ashfaque Faruquee’s [Chittagong Port](https://commons.wikimedia.org/wiki/File:Chittagong_Port.jpg), CC BY-SA 4.0, in the 1920px Commons rendition. See public/THIRD_PARTY_NOTICES.txt. The game uses local assets without a runtime network dependency.

Verification passed 203 unit tests, the production build and 20 focused Canvas browser tests. The browser suite used the original JPEG. Twelve layout checks with the final 1920px rendition covered desktop, emulated portrait and landscape. Physical phone testing remains outstanding. See flight-qa/final.log, browser.log and layout-review.json.


## 31 December 2026 · Shorter Part II chase

The chase now lasts 270 seconds at base speed. The earlier 510-second measurements describe the archived route. All seven locations remain, with a helicopter pursuit from 145 to 200 seconds. Three five-row gold trails award six fish per pickup. Previously earned fish and cooldowns carry over when an old checkpoint is mapped to the new route.

The chase draws at display density up to 2048 pixels on the long edge. It uses the existing rear-view Mimo, Tuktuki and Lady Don textures. Lady Don follows the selected lane with a short delay. Road signs use prefiltered Bengali headlines and a harbour motif. On keyboard desktops the ability strip is hidden during the chase. Touch buttons and the finale controls remain available.

Verification passed the production build, 201 unit tests including three complete simulated chases, and 18 focused Canvas browser cases. Reviewed desktop and emulated portrait and landscape screenshots after the caption and sign changes. See runner-hd-qa/release.log, canvas.log and layout-review-66700.json. Previous full recordings cover the longer route. No physical handset run was made.


> **Latest owner follow-up:** [shared-lane cats, readable boards and rooftop context](LANE_ROOF_REPORT_2026-12-30.md). The earlier wide companion offset and diagonal rear sprites are superseded. Current lane fit is verified against both complete sprite bounds, rather than only their center positions.

> **Presentation follow-up:** the owner requested a new elevated chase camera and an authored animated opening after reviewing this baseline. The [30 December camera/cinema report](RUNNER_CINEMA_REPORT_2026-12-30.md) is the current revision record. The screenshot montage, intermittent pursuit appearance, trailer and performance figures described below are historical baseline results; they are superseded where the follow-up says otherwise. Existing end-fight mechanics are retained for a later owner review.

Status: complete and verified for local owner review, 30 December 2026. The owner's master brief and helicopter supplement authorize one continuous Part II after the five Part I chapters, replacing the former separate Chapter 6–10 plan. No commit, push or deployment is authorized by this task.

## Preservation and entry

The pre-task Part I milestone was the companion/scenery follow-up: 176 unit tests, five maps, Chapter 5 Canvas 16/16 plus its strengthened focus case, AUTO 15/15 plus two native/rescue checks. The complete current regression results are recorded below. Pre-task backup: `F:/Khadok-Recovery/part-two-20261230/before.tar`.

The rooftop ending offers a guarded direct Part II handoff. Destination progress is saved before importing the scene. Earned chapter selection and Continue reach the same scene. There is no separate development game button and no player-facing Chapter 6–10 sequence. Existing Part I records and ability rewards remain readable.

## Architecture and route

`RunnerScene` is a dedicated Phaser perspective scene using textured plates, projected props and reference-consistent rear-view cat pose atlases. The existing engine is retained. The model is separate from rendering: a bounded fixed 20 ms simulation drives lane interpolation, jumping, crouching, fish, pursuit, ability clocks and scripted story phases. The scene restores the previous canvas dimensions/aspect when leaving. Portrait requires `setGameSize` as well as an explicit camera viewport; merely resizing the backing canvas preserved the old display aspect and was caught in screenshot review.

The authored route lasts 510 seconds before the rescue, with internal rooftop, residential, market, avenue, waterfront, rainy and nighttime sections. These are not separate chapters. A 55-second aerial encounter spans route time 330–385 seconds, with a four-second rotor/reveal lead-in, marked foam drops, sound gates, magical seals, fish and a concluding Dash opportunity. Background plates dissolve at section boundaries. Every row has at least one empty lane; rows are 2.85 seconds apart with approximately seven seconds' preview. Lane changes need much less time than a full two-lane crossing. Ability hazards always also have a lane-switch solution.

The eight environment plates were independently refined to native 1672 × 941 after desktop review exposed softness in the initial atlas crops. Old exports remain intact. The helicopter eases into view, with a brief music duck for its rotor cue, and Lady Don makes occasional side appearances even on a clean run. Her approach scale increases with pursuit pressure. Tuktuki's projected offset now keeps her silhouette separate from Mimo in either outside lane; the first full recording revealed that a smaller fixed offset hid her behind him on the left. Anatomical jump/crouch frames and brief ground-ring/dash feedback accompany the existing abilities.

Fish pickups have independent event IDs, so consecutive collections each produce feedback. Retry collection IDs prevent farming, and the final stretch filters out rows scheduled beyond the rescue boundary. Twelve optional short bilingual reactions rotate without immediate repetition. Live-region text changes only when its content changes, avoiding repeated screen-reader announcements at frame rate. Failed asset loads retain their retry panel when Escape is pressed. Settings refresh the HUD's language immediately. Nearby child/vehicle sprites retain a readable scale and true atlas aspect; desktop jumps now visually clear the authored boxes while retaining the same simulation timing and mobile leap height.

Production benchmarking identified a software-WebGL bottleneck in desktop AUTO: this host selected ANGLE SwiftShader, with approximately 20–30 FPS in the new scene versus 30 FPS in the kitchen. The unchanged Canvas path achieved approximately 60 FPS. A small startup selector now uses Canvas for known software renderer strings; hardware and unidentified renderers retain Phaser AUTO. Its disposable WebGL probe is released, and a blocked/unavailable probe falls back to Phaser's existing selection. Explicit `?renderer=canvas` and `?renderer=webgl` remain supported. This changes renderer selection, not engine, world simulation, artwork or campaign progression. Original measurements remain in `part-two-qa/performance-before-software-fallback.json`; final AUTO measurements are recorded separately.

The obstacle configuration includes toy boxes, cloth arches, Echo gates, magical toy-cart seals, Bhombola Tanim's tom-tom, Shehzad Chotu, Sayhan, Babushka and falling foam. Child encounters are playful gestures and recoverable pressure/slowdown, never injury. They do not move collision lanes secretly. The companion echoes the player's lane/hazard reaction and cannot independently cause failure.

## Ability audit and finale

The actual earlier rewards are Echo Meow (Q), Pounce/Sprint (Shift/X), Slide Punch (F) and Vanish (V). All are retained; the brief's “Super Punch” is treated as the established Slide Punch rather than silently renaming a saved ability. Q opens designated sound gates, F removes marked inanimate magical seals, Pounce assists pursuit/marked tail encounters, and Vanish gives another safe avoidance option. Existing state classes supply bounded Pounce/Punch/Vanish cooldowns. Resume cancels active movement/jump and grants a short grace period, while preserving cooldowns.

After the chase, Skeleton Tanisha holds a magical shield at a closed fictional path. The shield cracks; the cats continue while she remains behind, healthy and obscured by mist. A skippable 12-second sequence conveys the separation without graphic harm. The final courtyard has three progressive target phases. Phase one teaches Q/F/Shift targets. Later phases require Tuktuki to hold the matching opposite seal with T before Mimo completes his target. She visibly moves up to its floor projection, with a smooth depth/scale transition and a minimum 500 ms settling time; her lateral position must also reach the seal. Marked magical lane pulses add movement decisions. Major phases and partial target progress persist. Restored checkpoints show the teamwork instructions, which phase announcements no longer overwrite. Nine successful targets resolve the confrontation as a shared chicken dinner. Skeleton Tanisha's concluding call confirms her safety.

The existing kitchen never awarded a stolen legendary meat item: it explicitly saved an unsuccessful fridge attempt. Part II preserves that continuity as an unfinished meal mission (`meat: rumour`) and resolves it only at the ending (`meat: shared`). It does not fabricate an earlier collectible.

## Music, captures and artwork

The supplied folk MP3 is 211.44 seconds, stereo 44.1 kHz; the street beat is 63.869 seconds, stereo 44.1 kHz. Both are copied directly into the local audio graph. The folk recording accompanies chronological actual game-canvas captures, then crossfades into the street recording. Existing bass filtering/compression and independent mix controls remain. The street loop has a short gain envelope around its full-recording boundary, and the singleton lazily creates Part II tracks so earlier chapters retain their existing two-player behaviour. Audio analysis records are under `part-two-qa/`; acoustic/listening acceptance is separate from measured peaks and mix targets.

New art is generated through the built-in editor, using approved Mimo/Tuktuki atlases, the owner's location references and authorized human references. The owner explicitly confirmed guardian permission for the three child likenesses. No helicopter-antagonist photograph was actually attached with the supplement, so the pilot is an explicitly fictional goggled character. No real political/historical event or firearm attack is depicted. Source masters remain outside the production graph. Detailed source IDs, prompt summaries and runtime exports are recorded in the Part II provenance document.

## Verification ledger

- `npm.cmd run check`: **187 unit tests in 29 files, five valid maps, TypeScript, identity/secret checks and normal production build passed**. Log and machine result: `part-two-qa/project-check.*`.
- Complete canonical Canvas regression: **134/134 passed**, no failures, skips or flaky cases, 12.7 minutes. Final Part II presentation follow-up: **13/13 passed**. Together these cover **136 distinct Canvas cases**. Final cooperative-seal/checkpoint-instruction follow-up: **2/2 passed**.
- AUTO kitchen/runner regression: **29/29 passed**. After adding the targeted software-renderer fallback, explicit WebGL compatibility: **13/13 passed**. The slower software-WebGL path remains available for comparison.
- Installed Windows Firefox **162.0.2**: native pointer/keyboard helicopter controls, pause, reload, all nine cooperative targets and durable ending restoration passed. These use isolated checkpoint fixtures, not a claimed full Firefox runner journey. The helper returns to the menu before seeding a new fixture, so a legitimate shutdown save cannot overwrite it.
- Model checks include **1,000 complete route schedules** with an empty reachable lane in every row, three complete deterministic simulated chases, marked ability interactions, genuine jump/duck collision decisions, cooldowns, retry collection deduplication, strict saves and cooperative timing. Model schedules are not counted as human or normal-time browser playthroughs.
- Actual Bangla desktop, portrait and landscape review: **36 staged screens plus three finale follow-ups**, all visible controls inside the viewport, minimum 44 px touch targets, no horizontal overflow or browser errors. Recorded full journeys are reviewed separately.

**Four complete normal-time native-input journeys passed:** desktop-abilities: 564.756 s; mobile-lanes: 566.531 s; desktop-final-abilities: 564.242 s; desktop-release-combined: 568.740 s. Each began from an isolated earned rooftop fixture, then completed the montage, all 510 seconds of route progression, the entire helicopter encounter, rescue and all nine cooperative targets, without model-state mutation after entry. The final Bangla release run used default AUTO (the measured Canvas fallback), lane choices, real jump/duck collision avoidance, Q/F/Shift/V abilities and the concluding helicopter Pounce. Each saved the shared ending with no browser errors. These browser-driven journeys are distinct from human playtesting and shorter seeded fixtures. Machine summary: `part-two-qa/verification-summary.json`.

## Production performance

Measured sequentially on the production preview, without video encoding or another browser suite. Four scene points per renderer/layout (residential, helicopter, night and finale), two 90-frame samples each: **32 samples / 2,880 frames**. The existing kitchen was also measured on the same host. Results are local measurements, not physical-device guarantees.

| Selection / layout | Median frame time | Worst sample p95 | Key-event-to-rendered-frame p95 |
|---|---:|---:|---:|
| Canvas desktop | 16.7 ms | 16.8 ms | 12.2 ms |
| Canvas mobile emulation | 16.7 ms | 16.8 ms | 12.3 ms |
| AUTO desktop, software fallback | 16.7 ms | 16.8 ms | 11.7 ms |
| AUTO mobile emulation | 16.7 ms | 16.8 ms | 12.1 ms |

Canvas matches the kitchen's approximately 60 FPS baseline. The default software-renderer fallback improves this host's desktop AUTO from the measured 20–30 FPS range to approximately 60 FPS. Explicit WebGL remains available and tested; this host uses SwiftShader, not a hardware GPU. Browser-reported JS heap samples were about 10.1–11.35 MiB, with at most nine pooled encounter objects. These are coarse JS-heap readings, not total process/GPU memory or proof of zero memory leaks. Long-run object counts and recorded FPS include separate encoder overhead. Native browser key-to-frame measurements are not physical touchscreen latency. Full records: `performance*.json` and `part-one-baseline/performance.json`.

## Local trailer and recordings

The unpublished trailer is **24.94 seconds, 1280 × 720, VP9/Opus WebM**, with seekable duration/cues. It uses the final complete Bangla release recording, six actual staged Part I captures and the supplied folk/street recordings with a quiet bass-filtered mix. It shows the opening, tom-tom, helicopter, actual Pounce and Lady Don approach, then the original Bangla title. The Part II rescue and final resolution are excluded. Container, audio presence/headroom and seven extracted frames were verified; the full desktop/mobile recordings were also inspected through offline frame windows, including dense stride/rotor samples and ability/cooperative-seal moments.

Files: [local trailer](part-two-qa/khadok-part-two-trailer.webm), `trailer-edit.json`, `trailer-verification.json`, `recording-frame-review.json` and `journeys/` under `part-two-qa/`. Physical-device and subjective listening limits remain below.

## Preservation and local launch

All **519 pre-task files** remain present. All **99 earlier art files**, both earlier supplied music files, base Player/physics and fourteen core Part I implementation files match the pre-task backup. Expected integration changes are the rooftop entry, campaign/Continue registration, progress/archive fields, audio themes, localized copy and software-renderer selection. The empty root `Test-Path` terminal artifact is preserved. All 567 locale keys and interpolation slots match between languages.

The normal production audit found **zero raw-reference matches**, zero tracked private references, no development fixture/preview markers, and valid metadata on 67 asset files. Thirty-three private reference files remain outside the release graph. Exact-case/release-input checks passed for 177 source/test files and 198 resolved imports. Production output: 97 files, 34,817,149 bytes. No commit, push or deployment has been made; branch `feature/khadok`, HEAD `06c86f68ee3c5f3527797efbeb4950c4e799cdc7`, empty index.

Run **`npm.cmd run local`**, then open **http://localhost:5210/?renderer=canvas**. `npm.cmd` avoids the machine's blocked `npm.ps1` without changing execution policy. At the Chapter 5 rooftop choose **স্মৃতির পথ ধরে দ্বিতীয় পর্বে →**; earned chapter selection also offers **দ্বিতীয় পর্ব খেলো**. Continue restores the latest Part II position. QA uses isolated temporary browser contexts and an internal production-preview port; the owner's save is not replaced. Keep the canonical origin because browser storage is port-specific. Existing portable export/import remains available.

## Review limits

Mobile coverage uses browser-emulated touch, portrait, landscape and rotation; physical Android/iOS devices were not available. Quiet gains, filtering, playback/mute, pause and transitions were measured and tested; subjective listening and final likeness acceptance remain for the owner. No new real-person voice recording is created. The pilot is explicitly fictional because the supplement supplied no separate pilot photograph. Publication permissions remain separate from local technical verification. The trailer must stay unpublished until owner approval.

Private local backups: `F:/Khadok-Recovery/part-two-20261230/before.tar`, `after-local-review.tar` and `part-two-local-qa.tar`, with checksums in `after-manifest.json`. Source archives include untracked assets/tests, private references and ignored source masters; keep them private.

Final correction run passed all three cases, including actual missing-art recovery and mobile Shaon combat. Final production check passed with 212 unit tests. Across the two browser groups, all 63 distinct cases passed after the outdated asset route was corrected. No remaining failed case in the scoped verification.
